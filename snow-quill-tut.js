// Wilderland Arcade · Snow Kingdom · THE QUILL LESSON (snow-quill-tut.js)
// Jonah: "I don't know how to use quill add a tutorial". A short coach card that teaches the Cartographer's Quill by DOING, wherever you are standing:
//   1 take it out (9 or the ✒ Quill chip) · 2 draw a WALL on open snow · 3 what a BRIDGE is · 4 ink · 5 outlining Blank shapes · 6 put it away.
// Steps 1, 2 and 6 wait for you to really do it; 3-5 are picture cards (tap the card, or press Enter / E). The game is never paused.
// It starts by itself the first time you have the Quill and nothing else is going on (not in a boss fight, raid, realm, building or story scene).
// The small "?" beside the ink bar (while the Quill is out) replays it any time. Ink used in the lesson is given back. Save: W.um.q.tut = 1 when finished or skipped.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowQuillTut = C => { const {W} = C, Q = () => ((W.um = W.um || {v:1, s:0}).q = W.um.q || {}); let st = 0, since = 0, wait = 4, card = null, help = null, skipR = null, ink0 = null;
  const STEPS = [null,
    {h:'Your Quill', t:'You carry the Cartographer’s Quill. It draws real things onto the world. Take it out: press 9, or tap ✒ Quill in the bar (look under ⋯ More if it is not showing).', act:1, pic:'quill'},
    {h:'Draw a wall', t:'Now DRAG across some open snow near you (hold the mouse button or your finger and pull). That line becomes a wall. Enemies and their shots can’t get through it. Your own snowballs can.', act:1, pic:'wall'},
    {h:'Bridges', t:'Drag ACROSS water or an ice hole instead and the line becomes a bridge you can walk over. Blue line = it will work. Red = too long, not enough ink, or nothing to draw on.', pic:'bridge'},
    {h:'Ink', t:'Every drawing costs ink (the bar at the top) and fades after about 20 seconds. Ink refills by itself near any Guild camp or cartographer, and each map you buy adds some. A last drop always comes back, so you can never get stuck.', pic:'ink'},
    {h:'The Blank', t:'In the white Blank patches the pale shapes can’t be hurt. Draw a stroke beside one to OUTLINE it, then throw at it before the outline fades. Some story bosses work the same way.', pic:'blank'},
    {h:'Put it away', t:'While the Quill is out, dragging draws instead of aiming. Press 9 (or tap ✒ Quill) again to put it away. The small ? next to the ink bar shows this lesson again.', act:1, pic:'quill'}];
  const active = () => st > 0, go = n => { st = n; since = 0; if (n == 2 && ink0 == null) ink0 = C.quill().ink(); A.sfx && A.sfx('blip'); };
  const finish = how => { if (ink0 != null) { const q = C.quill(); q.addInk(Math.max(0, ink0 - q.ink())); ink0 = null; } st = 0; Q().tut = 1; C.save(); if (how == 'done') { C.say('✒ Quill lesson done! The ? by the ink bar shows it again', 3); A.sfx && A.sfx('win'); } };
  const start = () => { const q = C.quill(); if (!q || !q.has()) return false; ink0 = null; go(q.on() ? 2 : 1); return true; };
  const next = () => { if (!active()) return; if (st >= STEPS.length - 1) return finish('done'); go(st + 1); if (st == STEPS.length - 1 && !C.quill().on()) finish('done'); };
  const tick = dt => { const q = C.quill(); if (!q || !q.has()) return; if (!active()) { if (!Q().tut && C.calm()) { wait -= dt; if (wait <= 0) start(); } else wait = 4; return; } since += dt;
    if (st == 1 && q.on()) go(2); else if (st == STEPS.length - 1 && !q.on() && since > .3) finish('done'); else if (st > 1 && st < STEPS.length - 1 && !q.on() && STEPS[st].act) go(1); };
  const onDraw = pl => { if (st == 2 && pl && pl.cells && pl.cells.length) setTimeout(() => { if (st == 2) next(); }, 500); };
  const inR = (q, r) => r && q.x >= r.x && q.x <= r.x + r.w && q.y >= r.y && q.y <= r.y + r.h;
  // a tap: the ? button (replay), Skip, or the card itself on a picture step. Returns true when it used the tap.
  const down = q => { if (!active()) { if (help && inR(q, help) && C.quill() && C.quill().on()) { start(); return true; } return false; } if (inR(q, skipR)) { finish('skip'); C.say('✒ Lesson skipped. The ? by the ink bar shows it again', 2.4); return true; } if (inR(q, card)) { if (!STEPS[st].act) next(); return true; } return false; };
  const key = k => { if (!active()) return false; if (!STEPS[st].act && (k == 'Enter' || k == 'e' || k == 'E')) { next(); return true; } return false; };
  // ---------- drawing ----------
  const pic = (g, k, x, y, t) => { g.save(); g.translate(x, y); g.lineCap = 'round';   /* 84×64 little diagram, house style: flat shapes */
    g.fillStyle = '#eef5fc'; C.rr(g, 0, 0, 84, 64, 10); g.fill(); const a = (t*.7) % 1;
    if (k == 'wall' || k == 'quill') { g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; const x1 = 14 + 56*(k == 'wall' ? Math.min(1, a*1.4) : 1); if (k == 'wall') { g.beginPath(); g.moveTo(14, 40); g.lineTo(x1, 40); g.stroke(); g.lineWidth = 1.4; for (let i = 14; i <= x1; i += 9) { g.beginPath(); g.moveTo(i, 40); g.lineTo(i + 3, 28); g.stroke(); } g.beginPath(); g.moveTo(14, 28); g.lineTo(x1, 28); g.stroke(); }
      const qx = k == 'wall' ? x1 : 42, qy = k == 'wall' ? 40 : 40 + Math.sin(t*3)*3; g.fillStyle = '#f7f1e3'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(qx, qy); g.quadraticCurveTo(qx + 16, qy - 14, qx + 14, qy - 30); g.quadraticCurveTo(qx + 2, qy - 18, qx, qy); g.fill(); g.stroke(); g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + 12, qy - 26); g.stroke(); }
    else if (k == 'bridge') { g.fillStyle = '#7ac4ee'; g.fillRect(28, 6, 28, 52); g.strokeStyle = '#f7f1e3'; g.lineWidth = 12; g.beginPath(); g.moveTo(16, 32); g.lineTo(68, 32); g.stroke(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.6; for (const d of [-6, 6]) { g.beginPath(); g.moveTo(16, 32 + d); g.lineTo(68, 32 + d); g.stroke(); } const wx = 14 + 56*a; g.fillStyle = '#00B451'; g.beginPath(); g.arc(wx, 28, 5, 0, TAU); g.fill(); g.fillRect(wx - 4, 32, 8, 7); }
    else if (k == 'ink') { g.fillStyle = '#14204a'; C.rr(g, 8, 24, 68, 16, 8); g.fill(); g.fillStyle = '#f7f1e3'; C.rr(g, 22, 29, 48, 6, 3); g.fill(); g.fillStyle = '#3a2a1a'; C.rr(g, 22, 29, 48*(.25 + .75*Math.abs(Math.sin(t*.9))), 6, 3); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(12, 37); g.lineTo(18, 27); g.lineTo(15, 37); g.closePath(); g.fill(); }
    else if (k == 'blank') { g.fillStyle = '#fbf7ec'; C.rr(g, 4, 4, 76, 56, 8); g.fill(); const on = a > .45; g.globalAlpha = on ? 1 : .25; g.fillStyle = '#b7b0a2'; g.beginPath(); g.arc(52, 30, 10, 0, TAU); g.fill(); g.globalAlpha = 1; if (on) { g.strokeStyle = '#3a2a1a'; g.setLineDash([4, 3]); g.lineWidth = 1.6; g.beginPath(); g.arc(52, 30, 14, 0, TAU); g.stroke(); g.setLineDash([]); } g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(14, 50); g.lineTo(14 + 40*Math.min(1, a*2.2), 46); g.stroke(); if (a > .7) { g.fillStyle = '#fff'; g.strokeStyle = '#9fd4ee'; g.beginPath(); g.arc(16 + 30*((a - .7)/.3), 22 + 6*((a - .7)/.3), 4, 0, TAU); g.fill(); g.stroke(); } }
    g.restore(); };
  const wrapText = (g, s, w) => { const out = []; let line = ''; for (const word of s.split(' ')) { const tr = line ? line + ' ' + word : word; if (g.measureText(tr).width > w && line) { out.push(line); line = word; } else line = tr; } if (line) out.push(line); return out; };
  const draw = (g, t, VW, VH) => { const q = C.quill(); help = null; card = null; skipR = null; if (!q || !q.has()) return;
    if (!active()) { if (q.on()) { const x = VW/2 + 88, y = 74; help = {x:x - 4, y:y - 4, w:30, h:30}; g.fillStyle = 'rgba(20,32,74,.78)'; g.beginPath(); g.arc(x + 11, y + 11, 12, 0, TAU); g.fill(); g.fillStyle = '#D5F367'; g.font = '800 15px ' + A.font; g.textAlign = 'center'; g.fillText('?', x + 11, y + 16); } return; }
    const S = STEPS[st], w = Math.min(520, VW - 24), x = (VW - w)/2, small = w < 420, tw = w - (small ? 28 : 124); g.font = '600 13px ' + A.font; const lines = wrapText(g, S.t, tw), h = Math.max(small ? 0 : 92, 52 + lines.length*17 + 24), y = Math.max(118, C.barY() - h - (C.touch() ? 132 : 88)); card = {x, y, w, h};   /* above the message line; on touch screens above the big Throw button */
    g.fillStyle = 'rgba(0,0,0,.18)'; C.rr(g, x + 2, y + 4, w, h, 16); g.fill(); g.fillStyle = '#fffdf6'; C.rr(g, x, y, w, h, 16); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.5; C.rr(g, x, y, w, h, 16); g.stroke();
    if (!small) pic(g, S.pic, x + 14, y + 14, t); const tx = x + (small ? 14 : 110);
    g.textAlign = 'left'; g.fillStyle = '#8D5B1D'; g.font = '800 11px ' + A.font; g.fillText('✒ QUILL LESSON · ' + st + ' / ' + (STEPS.length - 1), tx, y + 20); g.fillStyle = '#14204a'; g.font = '800 17px ' + A.font; g.fillText(S.h, tx, y + 40); g.fillStyle = '#3d3d3d'; g.font = '600 13px ' + A.font; lines.forEach((l, i) => g.fillText(l, tx, y + 60 + i*17));
    const by = y + h - 22; g.font = '800 12px ' + A.font; g.fillStyle = S.act ? '#AB2372' : '#007a37'; g.fillText(S.act ? (st == 2 ? '▶ Your turn: drag to draw a wall' : st == 1 ? '▶ Your turn: press 9 or tap ✒ Quill' : '▶ Your turn: press 9 or tap ✒ Quill to put it away') : '▶ Tap this card, or press Enter, to go on', tx, by + 12);
    g.textAlign = 'right'; g.fillStyle = '#8a8478'; g.font = '700 11px ' + A.font; g.fillText('Skip ✕', x + w - 12, y + 20); skipR = {x:x + w - 62, y:y + 4, w:58, h:24}; };
  return {tick, draw, down, key, onDraw, active, start, adm:{state:() => ({st, tut:Q().tut | 0, card, help, skip:skipR, steps:STEPS.length - 1}), start:() => start(), next:() => (next(), st), reset:() => { st = 0; Q().tut = 0; wait = .2; return true; }, finish:() => finish('done')}}; };
})();
