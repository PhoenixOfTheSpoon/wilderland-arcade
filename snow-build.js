// Wilderland Arcade · Snow Kingdom · BUILDING MATERIALS (snow-build.js) — buildings + keeps art overhaul
// Walls and courtyard floors are drawn in the material of whoever built them, with depth (a lit top, a front face where the wall
// meets open ground), crenellations or spikes on top, snow, icicles, moss and cracks, so no two stretches look the same:
//   kingdom   Bau Bau's kingdom, Camp Cocoa and your outposts: pale stone, blue + gold trim
//   palisade  a freshly taken outpost (Walls 0): pointed logs        reinforced (Walls 3-4) · crystal (Walls 5): crystal-ice fortress
//   slate     Dumpling's army keeps: dark slate and black ice, spikes, the keep's own colour as trim
//   charred   Scorched Keeps (the Kindled): charred stone, glowing cracks, embers
//   shadow    Loki's Shadow Lands: dark stone with real blocks and carvings · ruin: mossy old stone · ice: crystal caves · stone: anything else
// matAt() is decided by snow-world.js (keeps ask snow-keeps.js). Low FX draws flat versions.
(function () {
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const H = (x, y, s) => { let h = (x*374761393 + y*668265263 + s*982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const MAT = {
  kingdom:{top:'#e4e8f0', face:'#b8c0d0', line:'rgba(90,100,130,.35)', trim:'#2f5fd0', gold:'#F9BF01', floor:['#dcd8cc', '#cfcabd'], cren:1, snow:1, ice:1},
  palisade:{top:'#9a6a40', face:'#7a4e2c', line:'rgba(60,35,15,.45)', floor:['#d8cdb4', '#cbbfa4'], logs:1, snow:1},
  reinforced:{top:'#d0d6e2', face:'#9aa4b8', line:'rgba(60,70,100,.45)', trim:'#2f5fd0', gold:'#F9BF01', floor:['#d6d4cc', '#c6c3b8'], cren:1, snow:1, ice:1, bands:1},
  crystal:{top:'#cfefff', face:'#8ec8ea', line:'rgba(255,255,255,.55)', trim:'#64CDF5', gold:'#ffffff', floor:['#e6f6ff', '#d2ecfa'], cren:1, snow:1, ice:1, shine:1},
  slate:{top:'#4a4e5c', face:'#2e313c', line:'rgba(0,0,0,.35)', floor:['#5a5c66', '#50525c'], spikes:1, snow:1, ice:1},
  charred:{top:'#3a302c', face:'#241c1a', line:'rgba(0,0,0,.4)', floor:['#4a403c', '#40363a'], glow:1},
  shadow:{top:'#4e3e6e', face:'#33264e', line:'rgba(10,0,30,.45)', trim:'#9a7ae0', floor:['#4a3c64', '#42355a'], cren:1, carve:1},
  ruin:{top:'#a8b0a0', face:'#828a7a', line:'rgba(40,50,40,.35)', floor:['#c0c4b4', '#b4b8a8'], moss:1, snow:1},
  ice:{top:'#9ac8e8', face:'#6a9ac0', line:'rgba(255,255,255,.4)', floor:['#a8d0ea', '#98c4e0'], shine:1},
  stone:{top:'#b8bcc4', face:'#8e939c', line:'rgba(40,40,60,.35)', floor:['#c8c8c8', '#bcbcbc'], cren:1, snow:1, ice:1}};
let C = null;
const drawFloor = (g, tx, ty, m) => { const M = MAT[m && m.k] || MAT.stone, TS = C.TS, sx = tx*TS, sy = ty*TS; g.fillStyle = M.floor[0]; g.fillRect(sx, sy, TS + 1, TS + 1); if (C.low()) return;
  const off = (ty % 2)*TS/2; g.fillStyle = M.floor[1]; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (H(tx*2 + i, ty*2 + j, 3) < .45) g.fillRect(sx + i*TS/2 + 1, sy + j*TS/2 + 1, TS/2 - 2, TS/2 - 2);
  g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy + TS/2); g.lineTo(sx + TS, sy + TS/2); g.moveTo(sx + (off ? TS/2 : 0) + TS/4, sy); g.lineTo(sx + (off ? TS/2 : 0) + TS/4, sy + TS/2); g.stroke();
  if (m && m.k == 'charred' && H(tx, ty, 9) < .12) { g.fillStyle = 'rgba(255,120,40,' + (.4 + .3*Math.sin(C.t()*3 + tx)) + ')'; g.beginPath(); g.arc(sx + 12 + H(tx, ty, 11)*24, sy + 12 + H(tx, ty, 13)*24, 2.5, 0, TAU); g.fill(); } };
const drawWall = (g, tx, ty, m, isW) => { const M = MAT[m && m.k] || MAT.stone, TS = C.TS, sx = tx*TS, sy = ty*TS, t = C.t(), lo = C.low(), up = isW(tx, ty - 1), dn = isW(tx, ty + 1), lf = isW(tx - 1, ty), rt = isW(tx + 1, ty), h = H(tx, ty, 17), FH = dn ? 0 : 18;
  // top face
  g.fillStyle = M.top; g.fillRect(sx, sy, TS + 1, TS - FH + 1);
  if (M.logs) { g.fillStyle = M.face; for (let i = 0; i < 4; i++) { const x = sx + i*12; g.fillRect(x + 10, sy, 2, TS - FH); } }
  else if (!lo) { g.strokeStyle = M.line; g.lineWidth = 1.2; g.beginPath(); const rows = 3; for (let r = 1; r < rows; r++) { const y = sy + r*(TS - FH)/rows; g.moveTo(sx, y); g.lineTo(sx + TS, y); }
    for (let r = 0; r < rows; r++) { const y0 = sy + r*(TS - FH)/rows, y1 = y0 + (TS - FH)/rows; let x = sx + (r % 2 ? 6 : 14) + H(tx, ty + r, 19)*8; while (x < sx + TS) { g.moveTo(x, y0); g.lineTo(x, y1); x += 14 + H(Math.floor(x), ty + r, 23)*12; } } g.stroke(); }
  if (M.bands && !lo) { g.fillStyle = 'rgba(70,80,110,.5)'; g.fillRect(sx, sy + (TS - FH)/2 - 2, TS + 1, 4); }
  if (M.shine && !lo) { g.fillStyle = 'rgba(255,255,255,' + (.18 + .1*Math.sin(t*1.5 + tx*.7)) + ')'; g.beginPath(); g.moveTo(sx + 6 + h*10, sy + 4); g.lineTo(sx + 14 + h*10, sy + 4); g.lineTo(sx + 4 + h*10, sy + TS - FH - 4); g.lineTo(sx - 4 + h*10, sy + TS - FH - 4); g.fill(); }
  if (M.moss && !lo && h < .4) { g.fillStyle = 'rgba(90,130,70,.55)'; g.beginPath(); g.ellipse(sx + 10 + h*30, sy + 8 + h*16, 8, 4, h, 0, TAU); g.fill(); }
  if (M.carve && !lo && h < .18) { g.strokeStyle = 'rgba(190,160,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx + TS/2, sy + (TS - FH)/2, 7, 0, TAU); g.moveTo(sx + TS/2, sy + (TS - FH)/2 - 7); g.lineTo(sx + TS/2, sy + (TS - FH)/2 + 7); g.stroke(); }
  if (M.glow && !lo) { const k = .45 + .35*Math.sin(t*2.4 + tx*1.3 + ty); g.strokeStyle = 'rgba(255,120,40,' + k + ')'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx + 8 + h*20, sy + 2); g.lineTo(sx + 14 + h*16, sy + 14); g.lineTo(sx + 10 + h*22, sy + TS - FH - 2); g.stroke(); if (h < .3) { g.fillStyle = 'rgba(255,170,60,' + k + ')'; g.beginPath(); g.arc(sx + 30, sy + 10 - ((t*14 + tx*7) % 20), 1.8, 0, TAU); g.fill(); } }
  // front face (where the wall meets open ground): darker, with block joints, icicles under it
  if (FH) { g.fillStyle = M.face; g.fillRect(sx, sy + TS - FH, TS + 1, FH); g.strokeStyle = M.line; g.lineWidth = 1; g.beginPath(); for (let x = sx + 8 + h*10; x < sx + TS; x += 16) { g.moveTo(x, sy + TS - FH); g.lineTo(x, sy + TS); } g.stroke();
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(sx, sy + TS, TS + 1, 6);
    if (M.ice && !lo && h < .55) { g.fillStyle = 'rgba(220,245,255,.9)'; for (let i = 0; i < 3; i++) { const x = sx + 8 + i*14 + H(tx, ty, 29 + i)*6, L = 5 + H(tx, ty, 31 + i)*8; g.beginPath(); g.moveTo(x - 2, sy + TS); g.lineTo(x + 2, sy + TS); g.lineTo(x, sy + TS + L); g.fill(); } }
    if (M.trim && H(tx, ty, 37) < .1) { g.fillStyle = M.trim; g.fillRect(sx + TS/2 - 6, sy + TS - FH - 14, 12, 18 + (M.gold ? 0 : 0)); g.fillStyle = M.gold || '#fff'; g.beginPath(); g.moveTo(sx + TS/2 - 6, sy + TS - FH + 4); g.lineTo(sx + TS/2, sy + TS - FH - 2); g.lineTo(sx + TS/2 + 6, sy + TS - FH + 4); g.fill(); }   // banner
    if (m && m.col && H(tx, ty, 39) < .12) { g.fillStyle = m.col; g.beginPath(); g.moveTo(sx + TS/2 - 7, sy + TS - FH - 12); g.lineTo(sx + TS/2 + 7, sy + TS - FH - 12); g.lineTo(sx + TS/2 + 7, sy + TS - 2); g.lineTo(sx + TS/2, sy + TS - 8); g.lineTo(sx + TS/2 - 7, sy + TS - 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(sx + TS/2, sy + TS - FH - 2, 4, 2.5, 0, 0, TAU); g.fill(); } }   // gecko banner in the keep's colour
  // the upper edge: snow, crenellations, spikes or pointed logs
  if (!up) { if (M.logs) { g.fillStyle = M.top; for (let i = 0; i < 4; i++) { const x = sx + i*12; g.beginPath(); g.moveTo(x, sy); g.lineTo(x + 6, sy - 9); g.lineTo(x + 12, sy); g.fill(); } }
    else if (M.spikes) { g.fillStyle = '#1e2028'; for (let i = 0; i < 4; i++) { const x = sx + 3 + i*12; g.beginPath(); g.moveTo(x, sy + 2); g.lineTo(x + 4, sy - 10 - (i % 2)*4); g.lineTo(x + 8, sy + 2); g.fill(); } g.fillStyle = 'rgba(160,210,255,.45)'; for (let i = 0; i < 4; i++) g.fillRect(sx + 6 + i*12, sy - 6, 1.5, 6); }
    else if (M.cren) { g.fillStyle = M.top; for (let i = 0; i < 3; i++) g.fillRect(sx + 2 + i*16, sy - 8, 10, 9); g.fillStyle = M.line; for (let i = 0; i < 3; i++) g.fillRect(sx + 2 + i*16, sy - 8, 10, 1.5); }
    if (M.snow) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(sx, sy + 3); for (let i = 0; i <= 4; i++) g.lineTo(sx + i*TS/4, sy + 4 + ((i + tx) % 2 ? 3 : 0)); g.lineTo(sx + TS + 1, sy); g.lineTo(sx, sy - (M.cren ? 0 : 1)); g.fill(); if (M.cren) for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(sx + 7 + i*16, sy - 8, 6, 2.5, 0, Math.PI, 0); g.fill(); } } }
  if (!lf && !lo) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(sx, sy, 3, TS - FH); } if (!rt && !lo) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(sx + TS - 4, sy, 4, TS); }
  // damage: cracks, a missing stone, rubble
  if (m && m.dmg > 0 && !lo) { g.strokeStyle = 'rgba(20,20,30,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx + 10 + h*20, sy + 2); g.lineTo(sx + 20 + h*10, sy + 18); g.lineTo(sx + 14 + h*16, sy + 30); if (m.dmg > 1) { g.moveTo(sx + 30, sy + 6); g.lineTo(sx + 38 - h*10, sy + 26); } g.stroke();
    if (m.dmg > 1 && h < .5) { g.fillStyle = 'rgba(30,30,40,.55)'; g.fillRect(sx + 18 + h*10, sy + 6, 12, 8); g.fillStyle = M.face; g.beginPath(); g.arc(sx + 14, sy + TS + 4, 4, 0, TAU); g.arc(sx + 26, sy + TS + 6, 3, 0, TAU); g.fill(); } } };
// scaffolding while your garrison rebuilds a captured keep's walls
const drawScaffold = (g, x, y, w, h, t) => { g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= w; i += 24) { g.moveTo(x + i, y + h); g.lineTo(x + i, y - 30); } g.moveTo(x, y - 10); g.lineTo(x + w, y - 10); g.moveTo(x, y + h*.5); g.lineTo(x + w, y + h*.5); g.stroke();
  g.fillStyle = '#e8f6ff'; for (let i = 0; i < Math.floor(w/30); i++) { const k = (t*.8 + i*.37) % 1; g.fillRect(x + 10 + i*30, y - 24 + k*20, 10, 7); } };
A.snowBuild = {init:o => { C = o; }, MAT, drawWall, drawFloor, drawScaffold};
})();
