// Wilderland Arcade · Snow Kingdom · THE UNMAPPED, part 2: BLANK ZONES (snow-blank.js)
// After the Prologue, the Blank shows up in the Frontier: one patch of white parchment near the region stone of every region you have NOT mapped.
// (Buy the region's real map from its cartographer and its patch is gone for good: what is truly mapped holds firm.)
// Inside a patch the enemies are half-invisible white SHAPES. Snowballs pass straight through them until you OUTLINE them: draw any Quill
// stroke close to a shape and it is pencilled in for 12 s, and can be hurt. Clear a patch: Frost Crystals + ink, and it stays quiet until tomorrow.
// The HUD flickers while you stand in the Blank, and its eerie theme plays. Save: W.um.z {regionId:dayNumber it was last cleared}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
A.snowBlank = C => { const {W, FR, TS, p} = C, U = W.um = W.um || {v:1, s:0}; U.z = U.z || {}; const R = 6*TS, OUT = 12;
  const hash = (a, b) => { let h = (a*374761393 + b*668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const day = () => Math.floor(Date.now()/864e5), pc = {};
  const at = m => { if (pc[m.id]) return pc[m.id]; const i = FR.MARKS.indexOf(m), a = hash(i, 77)*TAU, s = C.snap(m.x + Math.cos(a)*15, m.y + Math.sin(a)*15); return pc[m.id] = {x:(s.x + .5)*TS, y:(s.y + .5)*TS}; };
  const live = m => C.story() >= 7 && !C.mapped(m.id) && U.z[m.id] != day();
  const near = () => FR.MARKS.filter(m => Math.abs(m.x - p.x/TS) < 45 && Math.abs(m.y - p.y/TS) < 45 && live(m));
  let cur = null, woke = {};
  const zoneAt = (x, y) => near().find(m => { const a = at(m); return Math.hypot(x - a.x, y - a.y) < R; }) || null;
  const shapes = id => C.foes().filter(f => f.bl == id && !f.dead && f.hp > 0);
  const tick = (dt, t) => { cur = C.story() >= 7 && !(C.busy && C.busy()) ? zoneAt(p.x, p.y) : null;   /* no Blank patches in the middle of a story set piece */ if (!cur) return; const id = cur.id, a = at(cur);
    if (!woke[id]) { woke[id] = 1; const band = (+id.slice(-1)) >> 1, n = 3 + band; for (let i = 0; i < n; i++) { const an = i/n*TAU + 1, f = C.spawn(i % 3 == 2 ? 'wisp' : 'shade', a.x + Math.cos(an)*R*.55, a.y + Math.sin(an)*R*.55); if (f) { f.bl = id; f.out = 0; } } C.say('⚠ The Blank. Shapes you can barely see: draw a Quill stroke beside one to outline it, THEN throw', 4.2); A.sfx && A.sfx('bad'); }
    else if (!shapes(id).length) { const band = (+id.slice(-1)) >> 1, fr = 25*(band + 1); U.z[id] = day(); delete woke[id]; C.give({frost:fr, xp:60*(band + 1)}); C.quill().addInk(20); C.stat('snowBlank', 1, 'add'); C.save(); A.sfx && A.sfx('win'); C.say('✒ The Blank draws back from here… for today. +' + fr + ' 🔷, +20 ink. Only a real map will hold this ground', 4.4); } };
  // a Quill stroke passing close to a shape pencils it in
  const onStroke = (pl, t) => { let n = 0; const ax = pl.a.x, ay = pl.a.y, dx = pl.b.x - ax, dy = pl.b.y - ay, L2 = dx*dx + dy*dy || 1; for (const f of C.foes()) { if (!f.bl || f.dead) continue; const k = Math.max(0, Math.min(1, ((f.x - ax)*dx + (f.y - ay)*dy)/L2)), d = Math.hypot(f.x - (ax + dx*k), f.y - (ay + dy*k)); if (d < 150) { f.out = t + OUT + (U.relics && U.relics.a1 ? 4 : 0); n++; }   /* the Whitewarden's Lantern (Act I relic): outlines last longer */ } if (n) { A.sfx && A.sfx('coin'); C.say('✒ Outlined ' + n + '! Hit ' + (n == 1 ? 'it' : 'them') + ' before the pencil fades', 2); } return n; };
  let nagT = 0; const immune = (f, t) => { if (!f.bl || f.out > t) return false; if (t - nagT > 1.2) { nagT = t; C.num(f.x, f.y - 26, 'outline it first ✒', '#8a8478'); } return true; };
  const drawFoe = (g, f, t, raw) => { const o = f.out > t; g.save(); g.globalAlpha = o ? .92 : .1 + .05*Math.sin(t*4 + f.x); raw(); g.restore(); g.globalAlpha = 1;
    if (o) { const r = 24, left = (f.out - t)/OUT; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.arc(f.x, f.y - 8, r + Math.sin(t*9)*1.2, 0, TAU); g.stroke(); g.setLineDash([]); g.strokeStyle = '#2f8ad8'; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y - 8, r + 5, -Math.PI/2, -Math.PI/2 + TAU*left); g.stroke(); }
    else { g.strokeStyle = 'rgba(58,42,26,' + (.1 + .08*Math.sin(t*6 + f.y)) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(f.x, f.y - 8, 20, 0, TAU); g.stroke(); } };
  const drawWorld = (g, t) => { if (C.story() < 7 || (C.busy && C.busy())) return; for (const m of near()) { const a = at(m); if (!C.onScreen(a.x, a.y, R + 40)) continue; g.save(); g.fillStyle = window.Arcade.snowUmArt ? window.Arcade.snowUmArt.BLOB : 'rgba(251,247,236,.86)'; g.beginPath(); for (let i = 0; i <= 40; i++) { const an = i/40*TAU, rr = R*(.94 + .06*Math.sin(an*7 + t*1.3) + .03*Math.sin(an*13 - t*2)); g[i ? 'lineTo' : 'moveTo'](a.x + Math.cos(an)*rr, a.y + Math.sin(an)*rr); } g.closePath(); g.fill();
      g.strokeStyle = 'rgba(58,42,26,' + (.4 + .2*Math.sin(t*5)) + ')'; g.lineWidth = 1.5; g.setLineDash([7, 5, 2, 5]); g.stroke(); g.setLineDash([]); if (window.Arcade.snowUmArt) window.Arcade.snowUmArt.rim(g, t); g.clip(); g.strokeStyle = 'rgba(58,42,26,.1)'; g.lineWidth = 1; for (let i = -R; i < R; i += 26) { g.beginPath(); g.moveTo(a.x + i, a.y - R); g.lineTo(a.x + i + 60 + Math.sin(t + i)*4, a.y + R); g.stroke(); } g.restore(); } };
  const drawScreen = (g, t, VW, VH) => { if (!cur) return; g.fillStyle = 'rgba(251,247,236,.5)'; for (let i = 0; i < 5; i++) { const h = hash(Math.floor(t*9) + i*31, i); if (h < .55) continue; const y = 90 + hash(i, Math.floor(t*9))*120, w = 60 + h*260; g.fillRect(hash(Math.floor(t*7), i*3)*340, y, w, 3 + h*5); g.fillRect(VW - 20 - w*.5 - hash(i, 5)*60, 96 + hash(Math.floor(t*11), i)*110, w*.5, 3 + h*4); }
    g.font = '800 12px ' + A.font; g.textAlign = 'center'; g.fillStyle = 'rgba(58,42,26,' + (.6 + .3*Math.sin(t*6)) + ')'; g.fillText('THE BLANK · ' + shapes(cur.id).length + ' shape' + (shapes(cur.id).length == 1 ? '' : 's') + ' · outline, then throw', VW/2, 70); };
  return {tick, onStroke, immune, drawFoe, drawWorld, drawScreen, inZone:() => !!cur, count:() => Object.keys(U.z).filter(k => U.z[k] == day()).length,
    adm:{at:id => at(FR.MARKS.find(m => m.id == id)), tp:id => { const a = at(FR.MARKS.find(m => m.id == id)); p.x = a.x; p.y = a.y; return a; }, live:id => live(FR.MARKS.find(m => m.id == id)), state:() => ({cur:cur && cur.id, z:U.z, woke:Object.keys(woke)}), shapes:id => shapes(id).map(f => ({k:f.k, out:f.out, hp:f.hp}))}}; };
})();
