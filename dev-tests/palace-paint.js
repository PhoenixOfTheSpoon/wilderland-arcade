// node dev-tests/palace-paint.js .   (no browser)
global.window = global; window.Arcade = {};
require(require('path').resolve(process.argv[2] || '.') + '/snow-decor.js'); require(require('path').resolve(process.argv[2] || '.') + '/snow-palace.js');
let calls = 0; const ctx = new Proxy({}, {get:(o, k) => k in o ? o[k] : k == 'measureText' ? () => ({width:50}) : (k == 'createRadialGradient' || k == 'createLinearGradient') ? () => ({addColorStop(){}}) : (...a) => { calls++; }, set:(o, k, v) => { o[k] = v; return true; }});
const api = {W:{um:{clues:['a', 'b']}, sqx:{lore:4}, inf:{x:1}, fr:{maps:{a:1}}}, info:() => ({titles:3, explored:50, runes:3}), jump(){}, has:() => false, name:x => x, enter(){}, heal(){}, say(){}, talk(){}, openPanel:b => b(), low:() => false};
let bad = 0;
for (let lv = 1; lv <= 12; lv++) { const P = window.Arcade.snowPalace.build(lv, {tier:1, floors:[]}, api);
  P.floors.forEach((f, i) => { try { window.Arcade.snowDecor.paint(ctx, f, f.kind, lv, 0, api.info()); if (f.paint) f.paint(ctx); (f.live || []).forEach(fn => fn(ctx, 2.2)); f.stations.forEach(s => s.fn && s.fn()); } catch (e) { bad++; console.log('CRASH lv', lv, f.name, e.message); } }); }
console.log(bad ? bad + ' crashes' : 'no crashes', calls, 'draw calls');
