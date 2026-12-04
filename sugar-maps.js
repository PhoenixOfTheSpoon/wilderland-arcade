// Wilderland Arcade · SUGAR SIEGE maps, generation 2 (sugar-maps.js, build 24w).
// Jonah: "all the maps do not live up to there name and they're all the same", "make bigger maps", "all the bridges need to be not blocked off".
// Every level gets its own layout built from its NAME (a lake for Licorice Lake, a ring for Eggplant Eclipse, a spiral for Last Lollipop ...),
// its own ground and water colours, and a bigger field. Old saved runs keep the old generator (R.gv is missing on them), so nothing moves under a run in progress.
// sugar-siege.js genLevel calls MAPS.size(n) and MAPS.build(n, ctx); it then clears the keep area and the spawn points and makes sure every spawn can reach the keep.
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {};
const MAPS = SS.maps = {};
const G = 0, ROCK = 1, RIV = 2, BRG = 3, TREE = 4, CLIFF = 5;
// bigger fields (the old one was 36 x 22 for every level)
MAPS.size = n => n <= 6 ? [44, 26] : n <= 12 ? [50, 28] : n <= 18 ? [56, 32] : [62, 34];
const LOOK = {
  1:{a:'#e9ffd9', b:'#dcf8c8', dots:['#ff8ab8', '#ffe066', '#ff5f9e', '#ffffff']},
  2:{a:'#fff3d0', b:'#ffeab8', water:'#f6a13a', dots:['#ffffff', '#ffb84a', '#ffe066']},
  3:{a:'#ffe1e6', b:'#ffd3da', cliff:'#c85a78', cliffTop:'#f2a0b4'},
  4:{a:'#f6e6ff', b:'#eddcff', rock:['#ff9ad5', '#ffc8ec', '#c9a0ff']},
  5:{a:'#e8e4f4', b:'#dcd8ec', water:'#2a1a2a'},
  6:{a:'#f4f4ea', b:'#eaeadc', rock:['#f4efe6', '#e6e0d0', '#fff9ee']},
  7:{a:'#ffeed8', b:'#ffe6c8', water:'#ff9a7a', dots:['#ffffff', '#ffd08a']},
  8:{a:'#f6e2d0', b:'#eed6c0', water:'#4a2410', cliff:'#8a5a3a', cliffTop:'#c8945a'},
  9:{a:'#e6d8de', b:'#dccbd2', water:'#7a1f4a', dots:['#b8f08a', '#7a1f4a']},
  10:{a:'#ffffff', b:'#f6f2f8', tree:['#ffffff', '#ffe3ee', '#f4efe6']},
  11:{a:'#f2dcc0', b:'#ead0b0', tree:['#c8742a', '#a85a1a', '#e09a4a']},
  12:{a:'#d8c8ec', b:'#cdbbe4', rock:['#5a2a7a', '#7a3a9a', '#3a1a5a'], dots:['#ffe066', '#ffffff']},
  13:{a:'#e4fff6', b:'#d6f8ec', rock:['#ffffff', '#ff5f6e', '#ffd0d6']},
  14:{a:'#fff0f6', b:'#ffe4ee', rock:['#ff5f9e', '#5fc8ff', '#ffe066', '#8ae05a', '#c88aff']},
  15:{a:'#ffe6cc', b:'#ffdab8', tree:['#ff8a1a', '#ff9f3a', '#e86a00']},
  16:{a:'#f4dab0', b:'#ecce9c', cliff:'#a8641a', cliffTop:'#e0a04a'},
  17:{a:'#e6f0ff', b:'#d8e6fa', rock:['#9fd0f0', '#c8e6ff', '#7ab8e8']},
  18:{a:'#e2f4d8', b:'#d4ecc6', cliff:'#5a9a4a', cliffTop:'#a8dc8a'},
  19:{a:'#ead8cc', b:'#e0cabc', cliff:'#5a3220', cliffTop:'#9a6a4a'},
  20:{a:'#fff0f4', b:'#ffe2ea', cliff:'#ff8ab8', cliffTop:'#ffd0e2', rock:['#ffb38a', '#ff8ab8', '#b8f08a']},
  21:{a:'#e4ecd8', b:'#d8e2c8', rock:['#7a9a5a', '#9ab87a', '#5a7a3a']},
  22:{a:'#ffe8f0', b:'#ffdce8', cliff:'#b0306a', cliffTop:'#ff8ab8', water:'#8a3a1f'},
  23:{a:'#fff6e0', b:'#ffeecc', rock:['#ff5f9e', '#ffffff', '#ff8ab8']},
  24:{a:'#dcecd0', b:'#cfe2c0', cliff:'#2f6f2f', cliffTop:'#6ab85a', water:'#3a2a10', rock:['#4a8a3a', '#6ab85a', '#2f6f2f']}};
MAPS.look = n => LOOK[n] || null;
// ctx = {R (seeded random), set(x, y, v), at(x, y), W, H, KX, KY}. Returns {bridges:[...]} (stamped last, with both ends cleared) and optional sides for the spawn points.
MAPS.build = (n, c) => { const {R, set, at, W, H, KY} = c, ri = (a, b) => a + Math.floor(R()*(b - a + 1)), X0 = 10, X1 = W - 4, bridges = [];
  const rect = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v); };
  const blob = (cx, cy, r, v) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (x >= X0 - 1 && (x - cx)*(x - cx) + (y - cy)*(y - cy) <= r*r + R()*1.5) set(x, y, v); };
  const oval = (cx, cy, rx, ry, v) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x - cx)/rx)**2 + ((y - cy)/ry)**2; if (d <= 1) set(x, y, v); } };
  const ring = (cx, cy, rx, ry, v, gaps, th) => { for (let a = 0; a < 6.2832; a += .02) { if (gaps.some(g => Math.abs(((a - g + 9.4248) % 6.2832) - 3.1416) < (th || .22))) continue; set(Math.round(cx + Math.cos(a)*rx), Math.round(cy + Math.sin(a)*ry), v); } };
  const scatter = (k, v, rmax) => { for (let i = 0; i < k; i++) blob(ri(X0 + 1, X1), ri(1, H - 2), rmax > 1 && R() < .4 ? rmax : 1, v); };
  const singles = (k, v) => { for (let i = 0; i < k; i++) set(ri(X0, X1), ri(1, H - 2), v); };
  // a river running top to bottom (wide tiles), with nb bridges; returns its x at every row
  const riverV = (x, wide, nb, wander, lo, hi) => { const xs = [], rows = new Set(); let guard = 0; while (rows.size < nb && guard++ < 200) { const y = ri(2, H - 3); if (![...rows].some(q => Math.abs(q - y) < 4)) rows.add(y); }
    for (let y = 0; y < H; y++) { if (R() < wander) x = Math.max(lo, Math.min(hi, x + (R() < .5 ? -1 : 1))); xs.push(x); for (let w = 0; w < wide; w++) set(x + w, y, RIV); }
    for (const y of rows) bridges.push({x:xs[y], y, w:wide, dir:'h'}); return xs; };
  const wallH = (y, x0, x1, v, gaps, gw) => { for (let x = x0; x <= x1; x++) if (!gaps.some(q => x >= q && x < q + (gw || 2))) set(x, y, v); };
  const wallV = (x, y0, y1, v, gaps, gw) => { for (let y = y0; y <= y1; y++) if (!gaps.some(q => y >= q && y < q + (gw || 2))) set(x, y, v); };
  const mid = Math.floor((X0 + X1)/2), out = {bridges};
  switch (n) {
    case 1: scatter(4, ROCK, 1); singles(6, TREE); break;                                                   // Gumdrop Meadow: wide open, a few gumdrops
    case 2: riverV(ri(mid - 4, mid + 4), 1, 4, .55, X0 + 3, X1 - 3); for (let i = 0; i < 5; i++) { const x = ri(X0 + 1, X1 - 1), y = ri(2, H - 4); set(x, y, TREE); set(x - 1, y + 1, TREE); set(x + 1, y + 1, TREE); } break;   // Candy Corn Creek: a thin winding creek, many bridges, candy-corn triangles
    case 3: { const y1 = Math.floor(H*.3), y2 = Math.floor(H*.7); wallH(y1, X0, X1, CLIFF, [ri(X0 + 2, mid - 4), ri(mid + 2, X1 - 4)], 3); wallH(y2, X0, X1, CLIFF, [ri(X0 + 4, mid - 2), ri(mid + 4, X1 - 3)], 3); scatter(4, ROCK, 1); out.sides = [0, 1, 2]; break; }   // Radish Ridge: two long ridges
    case 4: { const gy = KY - 2; for (let x = mid - 7; x <= mid + 7; x++) { const k = 7 - Math.abs(x - mid), top = gy - 1 - Math.max(0, 3 - Math.floor(k/2)); for (let y = 0; y <= top; y++) set(x, y, ROCK); for (let y = gy + 5 + Math.max(0, 3 - Math.floor(k/2)); y < H; y++) set(x, y, ROCK); } scatter(3, TREE, 1); out.sides = [0, 0, 0, 0, 0]; break; }   // Taffy Pass: two rock masses, one narrow pass
    case 5: { const cy = KY, rx = Math.floor((X1 - X0)*.3), ry = Math.floor(H*.3); oval(mid, cy, rx, ry, RIV); bridges.push({x:mid - rx, y:cy, w:rx*2 + 1, dir:'h'}); bridges.push({x:mid, y:Math.floor(cy - ry), w:Math.floor(ry)*2 + 1, dir:'v'}); singles(8, TREE); break; }   // Licorice Lake: a dark lake with two crossing piers
    case 6: scatter(16, ROCK, 2); break;                                                                    // Cauliflower Crags
    case 7: { for (let x = 0; x < W; x++) { const d = 4 + Math.round(Math.sin(x*.45 + n)*1.5 + R()); for (let y = H - d; y < H; y++) if (x >= X0 - 2) set(x, y, RIV); } for (let i = 0; i < 4; i++) blob(ri(X0 + 2, X1 - 2), ri(3, H - 10), 1, RIV); singles(7, TREE); out.sides = [0, 1, 1, 0, 1]; break; }   // Sherbet Shore: the sea along the bottom, tide pools
    case 8: { const xs = riverV(ri(mid - 2, mid + 4), 2, 3, .3, X0 + 4, X1 - 5), cy = Math.floor(H/2); wallH(cy, X0, X1, CLIFF, [ri(X0 + 2, mid - 6), ri(mid + 7, X1 - 3)], 3); for (let w = 0; w < 2; w++) set(xs[cy] + w, cy, RIV); break; }   // Fudge Falls: a river over a cliff line
    case 9: for (let i = 0; i < 11; i++) blob(ri(X0 + 2, X1 - 1), ri(2, H - 3), R() < .4 ? 2 : 1, RIV); singles(9, TREE); break;                                                                   // Beetroot Bog: ponds everywhere
    case 10: singles(26, TREE); scatter(2, ROCK, 1); break;                                                 // Marshmallow Moor: open, lone marshmallow trees
    case 11: { for (let y = 0; y < H; y++) for (let x = X0; x <= X1 + 1; x++) if (R() < .5) set(x, y, TREE); for (let k = 0; k < 3; k++) { let y = Math.floor(H*(k + 1)/4); for (let x = W - 1; x >= 6; x--) { if (R() < .4) y = Math.max(2, Math.min(H - 3, y + (R() < .5 ? -1 : 1))); for (let d = -1; d <= 1; d++) set(x, y + d, G); if (x < 12) y += Math.sign(KY - y); } } break; }   // Toffee Thicket: dense trees, three winding trails
    case 12: { const cy = KY, rx = Math.floor((X1 - X0)*.34), ry = Math.floor(H*.38); ring(mid, cy, rx, ry, ROCK, [0, 1.5708, 3.1416, 4.7124], .2); ring(mid, cy, rx - 1, ry - 1, ROCK, [0, 1.5708, 3.1416, 4.7124], .22); oval(mid + 2, cy, Math.max(2, rx*.35), Math.max(2, ry*.4), ROCK); out.sides = [0, 1, 2]; break; }   // Eggplant Eclipse: a ring with four gates and a dark disc
    case 13: for (let i = 0; i < 6; i++) blob(X0 + 4 + Math.floor(i*(X1 - X0 - 6)/5), i % 2 ? Math.floor(H*.3) : Math.floor(H*.7), 3, ROCK); singles(5, TREE); break;                             // Peppermint Peaks: big round peaks in a zigzag
    case 14: { const cy = KY, road = 2; rect(X0 + 2, 1, mid - road - 1, cy - road - 1, ROCK); rect(mid + road + 1, 1, X1 - 1, cy - road - 1, ROCK); rect(X0 + 2, cy + road + 1, mid - road - 1, H - 2, ROCK); rect(mid + road + 1, cy + road + 1, X1 - 1, H - 2, ROCK);
      for (const [bx, by] of [[X0 + 4, 3], [mid + road + 3, 3], [X0 + 4, cy + road + 3], [mid + road + 3, cy + road + 3]]) rect(bx, by, bx + Math.floor((mid - X0)/2) - 3, by + Math.floor(H/4) - 3, G);   // hollow blocks: places to build inside
      out.fixed = [{x:W - 1, y:cy}, {x:mid, y:0}, {x:mid, y:H - 1}, {x:W - 1, y:cy - 1}, {x:mid + 1, y:0}]; break; }   // Jellybean Junction: one big crossroads
    case 15: for (let y = 2; y < H - 3; y += 4) for (let x = X0 + 1 + ((y/4) % 2 ? 2 : 0); x < X1 - 1; x += 5) rect(x, y, x + 1, y + 1, TREE); break;                                              // Pumpkin Patch Panic: neat rows of patches
    case 16: { for (let x = X0; x <= X1 + 3; x++) { const c0 = KY + Math.round(Math.sin(x*.32)*(H*.22)); for (let y = 0; y < H; y++) if (Math.abs(y - c0) > 2) { if (Math.abs(y - c0) <= 4 || R() < .1) set(x, y, CLIFF); } } out.sides = [0, 0, 0, 0, 0]; break; }   // Caramel Canyon: one winding canyon
    case 17: for (let i = 0; i < 6; i++) { const w = ri(5, 8), h = ri(4, 6), x = ri(X0 + 1, X1 - w), y = ri(1, H - h - 2); wallH(y, x, x + w, ROCK, [x + ri(1, w - 2)], 2); wallH(y + h, x, x + w, ROCK, [x + ri(1, w - 2)], 2); wallV(x, y, y + h, ROCK, [y + ri(1, h - 2)], 2); wallV(x + w, y, y + h, ROCK, [y + ri(1, h - 2)], 2); } break;   // Rock Candy Ruins: broken rooms with doorways
    case 18: { const x0 = X0 + 4, x1 = X1 - 4, y0 = 4, y1 = H - 5, cy = KY; wallH(y0, x0, x1, CLIFF, [mid - 1], 3); wallH(y1, x0, x1, CLIFF, [mid - 1], 3); wallV(x0, y0, y1, CLIFF, [cy - 1], 3); wallV(x1, y0, y1, CLIFF, [cy - 1], 3); for (let y = y0 + 3; y < y1 - 1; y += 4) for (let x = x0 + 4; x < x1 - 2; x += 6) if (Math.abs(y - cy) > 1 && Math.abs(x - mid) > 2) set(x, y, ROCK); out.sides = [0, 1, 2]; break; }   // Cabbage Court: a walled court with four gates and pillars
    case 19: for (let k = 0; k < 4; k++) { let x = X0 + 2 + k*Math.floor((X1 - X0)/4), y = k % 2 ? H - 3 : 2; const dy = k % 2 ? -1 : 1, gap = ri(3, 7); for (let s = 0; s < H - 6; s++) { if (s < gap || s > gap + 2) { set(x, y, CLIFF); set(x + 1, y, CLIFF); } y += dy; if (s % 2) x++; } } break;   // Cocoa Cliffs: stepped cliffs
    case 20: { const cy = KY, cx = mid + 2; for (let k = 0; k < 3; k++) ring(cx, cy, (X1 - X0)*(.42 - k*.13), H*(.44 - k*.13), k == 1 ? ROCK : CLIFF, [0 + k*1.05, 2.0944 + k*1.05, 4.1888 + k*1.05], .26); break; }   // Sorbet Summit: three rings round the top
    case 21: for (let y = 2; y < H - 2; y += 3) for (let x = X0 + 1; x <= X1; x += 3) set(x, y, ROCK); rect(mid - 2, 3, mid + 1, 6, ROCK); rect(mid - 2, H - 7, mid + 1, H - 4, ROCK); break;       // Artichoke Armory: rows of pillars and two stores
    case 22: { const wx = X0 + 6, cy = KY, gates = [Math.floor(H*.2), cy - 1, Math.floor(H*.8) - 2]; wallV(wx, 0, H - 1, CLIFF, gates, 3); wallV(wx + 1, 0, H - 1, CLIFF, gates, 3); for (let y = 0; y < H; y++) { set(wx + 5, y, RIV); set(wx + 6, y, RIV); } for (const gy of gates) bridges.push({x:wx + 5, y:gy + 1, w:2, dir:'h'}); scatter(5, ROCK, 1); break; }   // Bonbon Bastion: a wall with three gates behind a moat
    case 23: { const cy = KY, cx = mid + 1; for (let a = 0; a < 15.5; a += .035) { const r = 2.2 + a*((X1 - X0)*.034), x = Math.round(cx + Math.cos(a)*r), y = Math.round(cy + Math.sin(a)*r*((H - 4)/(X1 - X0))*1.25); if (Math.floor(a*2.2) % 5 == 0) continue; if (x >= X0 && x <= X1 + 1) set(x, y, ROCK); } break; }   // Last Lollipop: a swirl
    case 24: { const xs = riverV(X0 + 5, 2, 3, .15, X0 + 4, X0 + 7), x0 = mid + 2, x1 = X1 - 2, y0 = 5, y1 = H - 6, cy = KY; wallH(y0, x0, x1, CLIFF, [Math.floor((x0 + x1)/2) - 1], 3); wallH(y1, x0, x1, CLIFF, [Math.floor((x0 + x1)/2) - 1], 3); wallV(x0, y0, y1, CLIFF, [cy - 1], 3); wallV(x1, y0, y1, CLIFF, [cy - 1], 3); for (let y = y0 + 3; y < y1 - 1; y += 3) for (let x = x0 + 3; x < x1 - 1; x += 4) if (Math.abs(y - cy) > 1) set(x, y, ROCK); scatter(4, TREE, 1); void xs; break; }   // The Broccoli Throne: a moat, then the throne court
    default: scatter(8, ROCK, 2); scatter(4, TREE, 1); }
  return out; };
// stamp the bridges LAST and open both ends (two tiles each way), so no rock, tree or cliff ever blocks a bridge
MAPS.stampBridges = (bridges, c) => { const {set, at, W, H} = c, open = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const t = at(x, y); if (t == ROCK || t == TREE || t == CLIFF) set(x, y, G); };
  for (const b of bridges) { if (b.dir == 'h') { for (let k = 0; k < b.w; k++) if (at(b.x + k, b.y) == RIV) set(b.x + k, b.y, BRG); for (const d of [1, 2]) { open(b.x - d, b.y); open(b.x + b.w - 1 + d, b.y); } }
    else { for (let k = 0; k < b.w; k++) if (at(b.x, b.y + k) == RIV) set(b.x, b.y + k, BRG); for (const d of [1, 2]) { open(b.x, b.y - d); open(b.x, b.y + b.w - 1 + d); } } } };
})();
