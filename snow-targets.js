// Wilderland Arcade · Snow Kingdom · AUTO-TARGET ORDER (snow-targets.js)
// You choose what auto-target (T) aims at first. Press O (or tap the 🎯 button on touch screens) to open the panel:
// four kinds of target in your order + a tie-break rule. Every row has a big button, and keys 1–4 move a row up, 5 changes
// the tie-break, 0 resets, O closes — so it works with mouse, touch or keyboard alone.
// Save: W.tgt = {o:[kinds in order], tie:'strong'|'near'|'weak'}. snow-world calls A.snowTargets(C) → {pick, open, key, drawTouch, down}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const KIND = {pylon:{e:'🛡', n:'Shield pylons', d:'The pylons that protect a boss'}, boss:{e:'👑', n:'The boss', d:'The big one'}, elite:{e:'⭐', n:'Elite monsters', d:'Shielded, fast, splitting or healing ones'}, foe:{e:'🐾', n:'Other monsters', d:'Everything else'}};
const DEF = ['pylon', 'boss', 'elite', 'foe'], TIE = {strong:['Strongest first', 'Most hearts first, then the closest'], near:['Closest first', 'Whatever is nearest to you'], weak:['Weakest first', 'Fewest hearts left: finish them off']}, TIES = Object.keys(TIE);
A.snowTargets = C => { const {W, p} = C; const fix = () => { const T = W.tgt = W.tgt || {}; T.o = (Array.isArray(T.o) ? T.o : []).filter((k, i, a) => KIND[k] && a.indexOf(k) == i); DEF.forEach(k => { if (!T.o.includes(k)) T.o.push(k); }); if (!TIE[T.tie]) T.tie = 'strong'; if (T.mode != 'near') T.mode = 'order'; return T; };
  const T = fix(); let btn = null;
  const dist = q => Math.hypot(q.x - p.x, q.y - p.y);
  // every possible target with its kind; then: your order first, the tie-break second, distance last
  const pick = () => { const L = [], B = C.boss(); if (B && dist(B) < 680) { L.push({q:B, k:'boss', hp:B.hp, max:B.max}); for (const q of C.pylons()) L.push({q, k:'pylon', hp:q.hp || 1, max:q.max || q.hp || 1}); }
    for (const f of C.foes()) { if (f.dead || C.decoy(f)) continue; if (dist(f) > 600) continue; L.push({q:f, k:f.el || f.elite ? 'elite' : 'foe', hp:f.hp, max:f.max || f.hp || 1}); }
    if (!L.length) return null; if (T.mode == 'near') { L.sort((a, b) => dist(a.q) - dist(b.q)); return L[0].q; }   /* 16z: always the closest thing, whatever it is */ const rank = k => T.o.indexOf(k), val = c => T.tie == 'near' ? 0 : T.tie == 'weak' ? c.hp : -c.max;
    L.sort((a, b) => rank(a.k) - rank(b.k) || val(a) - val(b) || dist(a.q) - dist(b.q)); return L[0].q; };
  const up = i => { if (i <= 0 || i >= T.o.length) return; const k = T.o[i]; T.o[i] = T.o[i - 1]; T.o[i - 1] = k; C.save(); A.sfx && A.sfx('blip'); };
  const tie = () => { T.tie = TIES[(TIES.indexOf(T.tie) + 1) % TIES.length]; C.save(); A.sfx && A.sfx('blip'); };
  const mode = () => { T.mode = T.mode == 'near' ? 'order' : 'near'; C.save(); A.sfx && A.sfx('blip'); };
  const reset = () => { T.o = DEF.slice(); T.tie = 'strong'; T.mode = 'order'; C.save(); A.sfx && A.sfx('blip'); };
  const build = () => ({title:'🎯 Auto-target order', sub:'Auto-target aims at the first kind on this list that is near you.',
    rows:[{e:'📍', n:T.mode == 'near' ? 'Aiming at: the CLOSEST monster' : 'Aiming at: my order below', d:T.mode == 'near' ? 'Whatever is nearest: boss, pylon or monster' : 'Switch to always aim at the closest monster', btn:T.mode == 'near' ? 'Use my order' : 'Closest', ok:true, fn:mode},
      ...T.o.map((k, i) => ({e:KIND[k].e, n:(i + 1) + ' · ' + KIND[k].n, d:T.mode == 'near' ? 'Not used while aiming at the closest' : KIND[k].d + (i == 0 ? ' · aimed at FIRST' : ''), btn:i == 0 ? 'First' : '▲ Move up', ok:i > 0 && T.mode != 'near', fn:() => up(i)})),
      {e:'⚖', n:'Tie-break: ' + TIE[T.tie][0], d:T.mode == 'near' ? 'Not used while aiming at the closest' : TIE[T.tie][1], btn:'Change', ok:T.mode != 'near', fn:tie},
      {e:'🎯', n:'Auto-target: ' + (W.autoT ? 'ON' : 'OFF'), d:'When it’s off, throws go where you aim', btn:W.autoT ? 'Turn off' : 'Turn on', ok:true, fn:() => C.toggleAuto()},
      {e:'⌨', n:'Keys: 6 closest · 1–4 move up · 5 tie-break · 0 reset', d:'O or E closes this panel · T turns auto-target on/off any time'},
      {e:'↺', n:'Back to the usual order', d:'Pylons, boss, elites, others · strongest first', btn:'Reset', ok:true, fn:reset}]});
  const open = () => C.openPanel(build);
  const key = k => { if (!C.panelIs(build)) return false; if (k >= '1' && k <= '4') { up(+k - 1); return true; } if (k == '5') { tie(); return true; } if (k == '6') { mode(); return true; } if (k == '0') { reset(); return true; } if (k == 'o' || k == 'O') { C.closePanel(); return true; } return false; };
  // touch: a small 🎯 button under the minimap
  const drawTouch = (g, x, y) => { btn = {x:x - 22, y:y - 22, w:44, h:44}; g.fillStyle = 'rgba(20,32,74,.72)'; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.stroke(); g.font = '18px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('🎯', x, y + 6); };
  const down = q => { const b = btn; btn = null; if (b && q.x >= b.x && q.y >= b.y && q.x <= b.x + b.w && q.y <= b.y + b.h) { open(); return true; } return false; };
  return {pick, open, key, drawTouch, down, state:() => ({o:T.o.slice(), tie:T.tie, mode:T.mode}), adm:{up, tie, reset, mode}}; };
})();
