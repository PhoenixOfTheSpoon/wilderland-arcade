// Wilderland Arcade · Snow Kingdom · CAMP DIRECTORY (snow-campdir.js) · CAMP COCOA BIG part 4
// A signpost south of the campfire (and a "Camp" button on the map) lists every place in Camp Cocoa. Pick one to get a footprint
// trail and the gold arrow to its door, or switch to Jump to hop straight there (free, inside camp only, never mid-fight).
// Also: building dots on the minimap while you are in camp. Save: W.cdir {jump:0|1}. snow-world: CD = A.snowCampDir(C).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const DN = {mil:'Military', tre:'Treasure', home:'Home', spi:'Spirit', craft:'Crafting'}, DC = {mil:'#4f8cff', tre:'#F9BF01', home:'#ff9ad5', spi:'#9fe8ff', craft:'#D5F367'};
// ANCHOR: fixed places (tiles: where you stand)
const FIXED = [['fire', '🔥', 'Campfire', 50, 87.3], ['pip', '🐧', 'Old Pip', 46, 85.2], ['throne', '👑', 'The Throne', 50, 83.2], ['tent', '🎪', 'Arcade Tent', 48, 105.2], ['board', '⚔', 'War Table', 44.5, 91.7], ['keep', '🏰', 'The Keep', 57.5, 95],
  ['gN', '🚪', 'North Gate', 44.5, 60.5], ['gS', '🚪', 'South Gate', 44.5, 106.5], ['gW', '🚪', 'West Gate', 28.5, 86.5], ['gE', '🚪', 'East Gate', 82.5, 94.5]];
const X0 = 22, Y0 = 54, GW = 68, GH = 60;   /* the BFS window round both wards (tiles) */
A.snowCampDir = C => { const {W, TS, p} = C, CS = A.snowCastle, S = W.cdir = W.cdir || {jump:0}, POST = {x:50.5*TS, y:90.6*TS};
  let tgt = null, path = [], pT = 0, lay = false, prev = false;   /* admin: layout view, temporary level-12 preview (drawing only, never saved) */
  const places = () => { const L = []; for (const id in CS.PLOTS) { if (!C.lv(id)) continue; const sp = CS.SPOTS[id]; L.push({id, e:'🏠', n:CS.NAMES[id], dn:DN[CS.PLOTS[id][4]] || 'Camp', col:DC[CS.PLOTS[id][4]] || '#fff', x:(sp[0] + .5)*TS, y:(sp[1] + 1.5)*TS, room:1}); }
    for (const [id, e, n, x, y] of FIXED) L.push({id, e, n, dn:id[0] == 'g' ? 'Gate' : 'Square', col:'#ffffff', x:x*TS, y:y*TS}); return L; };
  const tiles = q => Math.round(Math.hypot(q.x - p.x, q.y - p.y)/TS);
  // ANCHOR: the walk trail (a small flood fill inside the camp)
  const route = () => { path = []; if (!tgt) return; const sx = Math.floor(p.x/TS) - X0, sy = Math.floor(p.y/TS) - Y0, ex = Math.floor(tgt.x/TS) - X0, ey = Math.floor(tgt.y/TS) - Y0; if (sx < 0 || sy < 0 || sx >= GW || sy >= GH || ex < 0 || ey < 0 || ex >= GW || ey >= GH) return;
    const from = new Int16Array(GW*GH).fill(-1), q = [ey*GW + ex]; from[q[0]] = q[0]; for (let h = 0; h < q.length; h++) { const c = q[h]; if (c == sy*GW + sx) break; const cx = c % GW, cy = (c - cx)/GW; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, k = ny*GW + nx; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || from[k] >= 0 || !C.open(nx + X0, ny + Y0)) continue; from[k] = c; q.push(k); } }
    let c = sy*GW + sx; if (from[c] < 0) return; for (let i = 0; i < 400 && from[c] != c; i++) { c = from[c]; path.push({x:(c % GW + X0 + .5)*TS, y:(Math.floor(c/GW) + Y0 + .5)*TS}); } };
  const pick = P => { if (S.jump == 2) { C.closePanel(); if (P.room) C.roomPanel(P.id); else C.say('Only buildings have a panel', 1.8); return; } if (S.jump) { if (!C.canJump()) { C.say('✨ You can only jump while you are inside Camp Cocoa and nothing is attacking', 2.6); return; } C.closePanel(); tgt = null; path = []; C.jump(P.x, P.y); C.say('✨ ' + P.n, 1.8); return; }
    tgt = P; pT = 0; route(); C.closePanel(); C.say('👣 Follow the footprints to ' + P.n, 2.4); };
  const open = () => C.openPanel(() => { const L = places().map(P => ({P, d:tiles(P)})); return {title:'🪧 Camp Cocoa Directory', sub:L.filter(o => o.P.room).length + ' buildings · pick a place to ' + (S.jump == 2 ? 'open its panel' : S.jump ? 'jump to its door' : 'see the way'),
    rows:[{e:S.jump == 2 ? '📋' : S.jump ? '✨' : '👣', n:S.jump == 2 ? 'Mode: Open panel' : S.jump ? 'Mode: Jump' : 'Mode: Show the way', d:S.jump == 2 ? 'Open a building’s upgrade panel from here, without walking in' : S.jump ? 'Hop straight to the door (free, inside camp)' : 'Footprints and the gold arrow lead you there', btn:'Switch', ok:true, fn:() => { S.jump = ((S.jump | 0) + 1) % 3; C.save(); }},
      ...(tgt ? [{e:'✖', n:'Stop showing the way', d:'to ' + tgt.n, btn:'Stop', ok:true, fn:() => { tgt = null; path = []; }}] : []),
      ...L.map(o => ({e:o.P.e, n:o.P.n, d:o.P.dn + ' · ' + o.d + ' tiles', btn:S.jump == 2 ? (o.P.room ? 'Panel' : '·') : S.jump ? 'Jump' : tgt && tgt.id == o.P.id ? '✓ Showing' : 'Show', ok:true, fn:() => pick(o.P)}))]}; });
  const things = L => { L.push({x:POST.x, y:POST.y, n:'Camp Directory', f:open}); };
  const tick = dt => { if (!tgt) return; if (Math.hypot(tgt.x - p.x, tgt.y - p.y) < 58) { C.say('📍 You are here: ' + tgt.n, 2); tgt = null; path = []; return; } pT -= dt; if (pT <= 0) { pT = .5; route(); } };
  const draw = (g, t) => { if (C.onScreen(POST.x, POST.y, 80)) { const x = POST.x, y = POST.y; g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y + 8, 18, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#8D5B1D'; g.fillRect(x - 3, y - 44, 6, 52);
      [['#FF4539', -40, 1], ['#F9BF01', -28, -1], ['#9fe8ff', -16, 1]].forEach(([c, dy, s]) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 4*s, y + dy - 5); g.lineTo(x + 22*s, y + dy - 5); g.lineTo(x + 30*s, y + dy); g.lineTo(x + 22*s, y + dy + 5); g.lineTo(x - 4*s, y + dy + 5); g.closePath(); g.fill(); g.strokeStyle = '#14204a'; g.lineWidth = 1.2; g.stroke(); }); }
    if (tgt) { path.forEach((q, i) => { if (i % 2 || !C.onScreen(q.x, q.y, 20)) return; const a = .65 + .3*Math.sin(t*5 - i*.5); g.fillStyle = 'rgba(249,191,1,' + a + ')'; g.beginPath(); g.ellipse(q.x - 4, q.y, 3.5, 5.5, 0, 0, TAU); g.ellipse(q.x + 5, q.y + 6, 3.5, 5.5, 0, 0, TAU); g.fill(); });
      g.strokeStyle = 'rgba(249,191,1,' + (.6 + .3*Math.sin(t*5)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(tgt.x, tgt.y, 22 + Math.sin(t*4)*3, 0, TAU); g.stroke(); } if (lay) drawLay(g); };
  // ANCHOR: admin layout view (plots, worst-case building boxes, sign boxes, interact spots; red where two overlap)
  const boxes = () => { const B = [], G = [], T = []; for (const id in CS.PLOTS) { const P = CS.PLOTS[id], sp = CS.SPOTS[id], x = (sp[0] + .5)*TS, y = (sp[1] + .9)*TS, w = CS.BOX[id][0]*1.28*CS.BSC, h = CS.BOX[id][1]*1.28*CS.BSC, sw = (CS.NAMES[id].length + 8)*7 + 18;
      G.push({id, k:'plot', x:P[0]*TS, y:P[1]*TS, w:P[2]*TS, h:P[3]*TS, col:DC[P[4]] || '#fff'}); B.push({id, k:'art', x:x - w/2, y:y - 10 - h, w, h}); T.push({id, k:'sign', x:x - sw/2, y:y + 2, w:sw, h:21}); }
    CS.SOON.forEach((P, i) => G.push({id:'soon' + i, k:'plot', x:P[0]*TS, y:P[1]*TS, w:P[2]*TS, h:P[3]*TS, col:'#aaaaaa'}));
    const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; for (const L of [G, B, T]) for (const a of L) a.bad = L.some(b => b !== a && hit(a, b));
    const sp = C.things().filter(q => !q.quiet && C.inWard(q.x, q.y)).map(q => ({n:q.n, x:q.x, y:q.y})); for (const a of sp) a.bad = sp.some(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < 60); return {G, B, T, sp}; };
  const drawLay = g => { const o = boxes(), R = (a, col, dash) => { g.strokeStyle = a.bad ? '#ff0000' : col; g.lineWidth = a.bad ? 4 : 2; g.setLineDash(dash || []); g.strokeRect(a.x, a.y, a.w, a.h); g.setLineDash([]); };
    o.G.forEach(a => R(a, a.col)); o.B.forEach(a => R(a, '#14204a', [6, 4])); o.T.forEach(a => R(a, '#F9BF01')); for (const a of o.sp) { g.strokeStyle = a.bad ? '#ff0000' : '#00b84a'; g.lineWidth = a.bad ? 4 : 2; g.beginPath(); g.arc(a.x, a.y, 30, 0, TAU); g.stroke(); } };
  const tpPanel = () => C.openPanel(() => ({title:'Admin: teleport to a building', sub:'Every plot, built or not', rows:Object.keys(CS.PLOTS).map(id => ({e:'🏠', n:CS.NAMES[id], d:(DN[CS.PLOTS[id][4]] || '') + ' · level ' + C.lv(id), btn:'Go', ok:true, fn:() => { const sp = CS.SPOTS[id]; C.closePanel(); C.jump((sp[0] + .5)*TS, (sp[1] + 1.5)*TS); }}))}));
  // ANCHOR: minimap dots (only while you are in camp, so the wider map stays clean)
  const mini = (g, mx, my, sc) => { if (!C.inCamp()) return; const r = sc > .5 ? 3 : 2; for (const P of places()) { if (!P.room) continue; g.fillStyle = '#14204a'; g.fillRect(mx + P.x/TS*sc - r/2 - .5, my + P.y/TS*sc - r/2 - .5, r + 1, r + 1); g.fillStyle = P.col; g.fillRect(mx + P.x/TS*sc - r/2, my + P.y/TS*sc - r/2, r, r); }
    if (tgt) { g.strokeStyle = '#F9BF01'; g.lineWidth = 1.5; g.beginPath(); g.arc(mx + tgt.x/TS*sc, my + tgt.y/TS*sc, 4, 0, TAU); g.stroke(); } };
  return {things, tick, draw, mini, open, prev:() => prev, target:() => tgt ? {x:tgt.x, y:tgt.y} : null,
    adm:{layout:() => { lay = !lay; C.say('Admin: camp layout ' + (lay ? 'shown (plots, dashed = biggest building, gold = sign, green = interact spot, RED = overlap)' : 'hidden'), 3); return lay; }, preview:() => { prev = !prev; C.say('Admin: level-12 preview ' + (prev ? 'ON (drawing only, your save is not changed)' : 'off'), 3); return prev; }, tp:() => (tpPanel(), true), boxes:() => { const o = boxes(); return {bad:[...o.G, ...o.B, ...o.T].filter(a => a.bad).map(a => a.k + ':' + a.id), spots:o.sp.filter(a => a.bad).map(a => a.n), n:[o.G.length, o.B.length, o.T.length, o.sp.length]}; }, state:() => ({jump:S.jump, tgt:tgt ? tgt.id : null, path:path.length, post:[POST.x/TS, POST.y/TS], places:places().map(P => [P.id, +(P.x/TS).toFixed(1), +(P.y/TS).toFixed(1), !!P.room])}), open:() => (open(), true), pick:id => { const P = places().find(q => q.id == id); if (!P) return false; pick(P); return true; }, mode:j => { S.jump = j === 2 ? 2 : j ? 1 : 0; return S.jump; }, stop:() => { tgt = null; path = []; }}};
};
})();
