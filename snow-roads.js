// Wilderland Arcade · Snow Kingdom · ROADS + TRAIL MARKER (snow-roads.js) — MAP REVAMP part 2
// - Builds clear roads (2 tiles wide, PATH = +20% speed, mounts welcome) between Camp Cocoa, waystones, villages,
//   keeps and landmarks: a spanning tree of short links, each found with A* and carved through snow, drifts and trees
//   (rocks and frozen water only in the new lands, as a cut or an ice bridge). Never through walls, gates, veils, houses
//   or camp/keep walls, so nothing locked can be skipped. Deterministic: the same roads every load.
// - Trail marker: click anywhere on the big map (not in fast-travel mode) to get a dotted trail there.
(function () {
const A = window.Arcade = window.Arcade || {};
A.snowRoads = C => {
  const {N, M, T, TS} = C, newLand = (x, y) => x >= 140 || y >= 140;
  const NO = new Set([T.WALL, T.GATE, T.VEIL, T.HOUSE, T.HOLE, T.CAMP, 16]);
  const cost = (x, y, carve) => { const v = M[y*N + x]; if (v == T.CAMP && !carve) return 1.2;   /* CAMP COCOA BIG: trails may cross the camp floor and its gates (roads are still never carved through it) */ if (NO.has(v)) return -1; if (v == T.PATH || v == T.FLOOR) return 1; if (v == T.SNOW || v == T.ICE || v == T.CAVE) return 2.2; if (v == T.DEEP) return 2.6;
    if (v == T.TREE || v == T.DEAD) return carve ? 5 : 3; if (v == T.ROCK) return carve && newLand(x, y) ? 14 : -1; if (v == T.WATER) return carve && newLand(x, y) ? 12 : -1; return C.SOLID[v] ? -1 : 2.5; };
  // A* with a binary heap on the tile grid
  const astar = (sx, sy, tx, ty, carve, maxN = 60000) => { const NN = N*N, g = new Float32Array(NN).fill(1e9), from = new Int32Array(NN).fill(-1), shut = new Uint8Array(NN), heap = [], fz = []; const s = sy*N + sx, t = ty*N + tx; if (cost(sx, sy, carve) < 0 && !carve) {}
    const h = i => { const x = i % N, y = (i - x)/N; return Math.abs(x - tx) + Math.abs(y - ty); };   /* consistent (every step costs ≥ 1): each tile closes once */
    const push = (i, f) => { heap.push(i); fz.push(f); let k = heap.length - 1; while (k > 0) { const pk = (k - 1) >> 1; if (fz[pk] <= fz[k]) break; [heap[pk], heap[k]] = [heap[k], heap[pk]]; [fz[pk], fz[k]] = [fz[k], fz[pk]]; k = pk; } };
    const pop = () => { const top = heap[0], lh = heap.pop(), lf = fz.pop(); if (heap.length) { heap[0] = lh; fz[0] = lf; let k = 0; for (;;) { const l = 2*k + 1, r = l + 1; let m = k; if (l < heap.length && fz[l] < fz[m]) m = l; if (r < heap.length && fz[r] < fz[m]) m = r; if (m == k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [fz[m], fz[k]] = [fz[k], fz[m]]; k = m; } } return top; };
    g[s] = 0; push(s, h(s)); let n = 0;
    while (heap.length && n++ < maxN) { const i = pop(); if (shut[i]) continue; shut[i] = 1; if (i == t) { const out = []; for (let j = t; j != -1; j = from[j]) out.push(j); return out.reverse(); } const x = i % N, y = (i - x)/N;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 1 || ny < 1 || nx >= N - 1 || ny >= N - 1) continue; const c = cost(nx, ny, carve); if (c < 0) continue; const j = ny*N + nx, ng = g[i] + c; if (ng < g[j]) { g[j] = ng; from[j] = i; push(j, ng + h(j)); } } }
    return null; };
  const changed = [];
  const carveAt = (x, y) => { if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) return; const i = y*N + x, v = M[i]; if (NO.has(v) || v == T.PATH || v == T.FLOOR) return;
    if (v == T.WATER) { if (!newLand(x, y)) return; M[i] = T.ICE; } else if (v == T.ROCK) { if (!newLand(x, y)) return; M[i] = T.PATH; } else if (v == T.SNOW || v == T.DEEP || v == T.TREE || v == T.DEAD || v == T.ICE) M[i] = v == T.ICE ? T.ICE : T.PATH; else return; changed.push(i); };
  let roadsN = 0, links = [];
  const build = pts => { const P = pts.filter(q => q && q.x > 1 && q.y > 1 && q.x < N - 2 && q.y < N - 2);
    // spanning tree of short links (Prim), at most 75 tiles each; then a few extra links so loops exist
    const inT = [0], E = []; const used = new Set([0]); while (inT.length < P.length) { let best = null; for (const a of inT) for (let b = 0; b < P.length; b++) { if (used.has(b)) continue; const d = Math.hypot(P[a].x - P[b].x, P[a].y - P[b].y); if (!best || d < best.d) best = {a, b, d}; } if (!best) break; used.add(best.b); inT.push(best.b); if (best.d <= 75) E.push(best); }
    for (const e of E) { const a = P[e.a], b = P[e.b], path = astar(a.x, a.y, b.x, b.y, true); if (!path) continue; links.push([a, b]); roadsN++;
      for (const i of path) { const x = i % N, y = (i - x)/N; carveAt(x, y); carveAt(x + 1, y); } }
    return {links:roadsN, tiles:changed.length}; };
  // ---------- trail marker ----------
  let trail = null, reT = 0;
  const setTrail = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= N || ty >= N) return; const px = Math.floor(C.p.x/TS), py = Math.floor(C.p.y/TS);
    if (trail && Math.hypot(trail.tx - tx, trail.ty - ty) < 3) { trail = null; C.say('🧭 Trail cleared', 1.4); return; }
    let goal = null; for (let r = 0; r < 6 && !goal; r++) for (let dy = -r; dy <= r && !goal; dy++) for (let dx = -r; dx <= r && !goal; dx++) if (cost(tx + dx, ty + dy, false) > 0) goal = {x:tx + dx, y:ty + dy};
    if (!goal) return C.say('🧭 No way to walk there', 1.6); const path = astar(px, py, goal.x, goal.y, false, 90000); if (!path) return C.say('🧭 No way to walk there yet', 1.6);
    trail = {tx:goal.x, ty:goal.y, path}; C.say('🧭 Trail marked: follow the dotted line (click the same spot to clear it)', 2.6); };
  const tick = dt => { if (!trail) return; const px = Math.floor(C.p.x/TS), py = Math.floor(C.p.y/TS); if (Math.abs(px - trail.tx) + Math.abs(py - trail.ty) <= 2) { trail = null; C.say('🧭 You made it!', 1.6); return; }
    reT -= dt; if (reT <= 0) { reT = 1.5; let near = 1e9, k = 0; for (let j = 0; j < trail.path.length; j++) { const i = trail.path[j], x = i % N, y = (i - x)/N, d = Math.abs(x - px) + Math.abs(y - py); if (d < near) { near = d; k = j; } }
      if (near > 5) { const p2 = astar(px, py, trail.tx, trail.ty, false, 90000); if (p2) trail.path = p2; } else trail.path = trail.path.slice(k); } };
  const drawWorld = (g, t) => { if (!trail) return; g.save(); for (let j = 2; j < Math.min(trail.path.length, 140); j += 2) { const i = trail.path[j], x = (i % N + .5)*TS, y = ((i - i % N)/N + .5)*TS; if (!C.onScreen(x, y)) continue; g.globalAlpha = .55 + .35*Math.sin(t*4 - j*.3); g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(x, y + 8, 5, 0, Math.PI*2); g.fill(); }
    const ex = (trail.tx + .5)*TS, ey = (trail.ty + .5)*TS; if (C.onScreen(ex, ey)) { g.globalAlpha = 1; g.strokeStyle = '#F9BF01'; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, 18 + 4*Math.sin(t*4), 0, Math.PI*2); g.stroke(); } g.restore(); };
  const drawMap = (g, ms) => { if (!trail) return; g.save(); g.strokeStyle = '#F9BF01'; g.lineWidth = 2.5; g.setLineDash([4, 4]); g.beginPath(); trail.path.forEach((i, j) => { const q = ms({x:i % N, y:(i - i % N)/N}); if (j % 3 && j != trail.path.length - 1) return; j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.stroke(); g.setLineDash([]); const q = ms({x:trail.tx, y:trail.ty}); g.fillStyle = '#F9BF01'; g.beginPath(); g.arc(q.x, q.y, 5, 0, Math.PI*2); g.fill(); g.restore(); };
  return {build, astar, setTrail, tick, drawWorld, drawMap, trail:() => trail, links:() => links, changed:() => changed, cost};
};
})();
