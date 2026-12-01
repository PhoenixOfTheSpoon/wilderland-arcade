// node dev-tests/palace-walk.js .   (no browser; run from the repo root)
// Builds the palace at castle levels 1..12 and flood-fills every floor with the same collision rule as snow-interiors.js hit():
// every station, door/exit spot and arrival spot must be reachable from the floor's entry and not inside a prop.
global.window = global; window.Arcade = {};
const fs = require('fs'), src = fs.readFileSync(require('path').resolve(process.argv[2] || '.') + '/snow-interiors.js', 'utf8'); const SOL = {};
for (const m of src.matchAll(/\n  (\w+):\{solid:(null|\[(\d+), (\d+)\])/g)) SOL[m[1]] = m[2] == 'null' ? null : [+m[3], +m[4]];
require(require('path').resolve(process.argv[2] || '.') + '/snow-decor.js'); require(require('path').resolve(process.argv[2] || '.') + '/snow-palace.js');
const jumps = []; const api = {W:{}, info:() => ({titles:3, explored:50}), jump:(n, x, y) => jumps.push([n, x, y]), has:() => true, name:x => x, enter:() => {}, heal(){}, say(){}, talk(){}, openPanel(){}, low:() => false};
let bad = 0;
for (let lv = 1; lv <= 12; lv++) { jumps.length = 0; const P = window.Arcade.snowPalace.build(lv, {tier:1, floors:[]}, api);
  P.floors.forEach(f => (f.ex || []).forEach(e => { try { e.f(); } catch (er) {} }));   // collect every door's arrival spot
  P.floors.forEach((f, fi) => { const L = []; for (const [k, x, y] of f.props) { const s = SOL[k]; if (s === undefined) { console.log('UNKNOWN PROP', k); bad++; continue; } if (s) L.push([x - s[0]/2, y - s[1] + 6, s[0], s[1]]); }
    const hit = (x, y) => { const R = 12; if (x < R + 2 || x > f.w - R - 2 || y < 8) return true; if (y > f.h - 8 && Math.abs(x - f.w/2) > 24) return true; for (const [a, b, w, h] of L) if (x > a - R && x < a + w + R && y > b - 4 && y < b + h + 6) return true; return false; };
    const S = 4, NX = Math.ceil(f.w/S), NY = Math.ceil(f.h/S), seen = new Uint8Array(NX*NY), q = [];
    const start = fi == 0 ? [f.w/2, f.h - 26] : (jumps.find(j => j[0] == fi) || [0, f.w/2, f.h - 26]).slice(1);
    if (hit(start[0], start[1])) { console.log('lv', lv, f.name || 'throne', 'START blocked', start); bad++; return; }
    q.push([Math.round(start[0]/S), Math.round(start[1]/S)]); seen[q[0][1]*NX + q[0][0]] = 1;
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= NX || ny >= NY || seen[ny*NX + nx]) continue; if (hit(nx*S, ny*S)) continue; seen[ny*NX + nx] = 1; q.push([nx, ny]); } }
    const ok = (x, y) => { for (let r = 0; r <= 28; r += 4) for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const gx = Math.round((x + dx)/S), gy = Math.round((y + dy)/S); if (gx >= 0 && gy >= 0 && gx < NX && gy < NY && seen[gy*NX + gx]) return true; } return false; };
    const spots = [...f.stations.map(s => ['station ' + s.n, s.x, s.y]), ...(f.ex || []).map(e => ['ex ' + e.n, e.x, e.y]), ...jumps.filter(j => j[0] == fi).map(j => ['arrive', j[1], j[2]])];
    for (const [n, x, y] of spots) { if (!ok(x, y)) { console.log('lv', lv, f.name || 'throne', 'UNREACHABLE', n, x, y); bad++; } }
    for (const j of jumps.filter(j => j[0] == fi)) if (hit(j[1], j[2])) { console.log('lv', lv, f.name || 'throne', 'ARRIVAL inside a prop', j); bad++; } });
  if (lv == 1 || lv == 12) console.log('lv ' + lv + ': ' + P.floors.length + ' rooms · ' + P.floors.map(f => f.name || 'Throne Hall').join(', '));
}
console.log(bad ? bad + ' problems' : 'every door, station and arrival reachable at every level');
