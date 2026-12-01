// node dev-tests/decor-paint.js ./snow-decor.js   (no browser)
// Calls snow-decor.js paint() + live() for every room kind × level 1..12 × floor 0/1 on a fake 2D context: catches crashes and counts draw calls.
global.window = global; window.Arcade = {};
require(require('path').resolve(process.argv[2] || './snow-decor.js'));
const D = window.Arcade.snowDecor; let calls = 0;
const ctx = new Proxy({}, {get:(o, k) => k in o ? o[k] : (k == 'createRadialGradient' || k == 'createLinearGradient') ? () => ({addColorStop(){}}) : typeof k == 'string' ? (...a) => { calls++; } : undefined, set:(o, k, v) => { o[k] = v; return true; }});
const kinds = Object.keys(D.THEME), I = {runes:3, loki:1, bau:1, mau:1, god:1, lit:1, um:1, a1:1, a2:1, a3:0, abyBest:12, endBest:3, raids:7, explored:88, titles:9, gs:5600, tier:11, asc:1, frost:2e7};
let bad = 0;
for (const k of kinds) for (let lv = 1; lv <= 12; lv++) for (const fl of [0, 1]) { const f = {w:[480, 672, 768][lv >= 9 ? 2 : lv >= 5 ? 1 : 0], h:336, parts:lv >= 5 ? [{x:456, gap:[140, 210]}] : [], props:[]};
  try { const c0 = calls; D.paint(ctx, f, k, lv, fl, I); const L = []; D.live(f, k, lv, L, () => false); L.forEach(fn => fn(ctx, 3.3)); if (lv == 12 && fl == 0) process.stdout.write(k + ':' + (calls - c0) + ' '); } catch (e) { bad++; console.log('\nCRASH', k, lv, fl, e.message); } }
for (const k of kinds) { D.sig(k, I); D.sig(k, {}); }
console.log('\n' + (bad ? bad + ' crashes' : 'no crashes') + ' · stages', [1, 3, 6, 9, 12].map(D.stage).join(','));
