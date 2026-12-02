// ACT X · the belly's own floor and walls (snow-actx-belly.js): opaque tiles over the open world
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world();
 const r = await p.evaluate(() => { const B = window.Arcade.snowActXBelly; if (!B) return null; const TS = 48, RAD = 6, GW = 2*RAD + 5, H = RAD + 2, seen = new Uint8Array(GW*GW); for (let y = 0; y < GW; y++) for (let x = 0; x < GW; x++) if (Math.hypot(x - H, y - H) <= RAD - 2 && !(x == H + 2 && y == H)) seen[y*GW + x] = 1;
   const c = document.createElement('canvas'); c.width = c.height = GW*TS; const g = c.getContext('2d'); g.fillStyle = '#00ff00'; g.fillRect(0, 0, c.width, c.height);
   const cv = {c:{x:(H + .5)*TS, y:(H + .5)*TS}, grid:{ox:0, oy:0, seen, GW}}; const done = B.draw(g, 1, cv, RAD, TS, null); const px = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data);
   let green = 0; const d = g.getImageData(0, 0, c.width, c.height).data; for (let y = 0; y < c.height; y += 6) for (let x = 0; x < c.width; x += 6) { if (Math.hypot(x - cv.c.x, y - cv.c.y) > (RAD + 3)*TS) continue; const i = (y*c.width + x)*4; if (d[i + 1] > 200 && d[i] < 80) green++; }
   return {done, floor:px((H + .5)*TS + 10, (H + .5)*TS - 14), wall:px((H + 2.5)*TS + 12, (H + .5)*TS - 12), green, none:B.draw(g, 1, {c:cv.c}, RAD, TS, null)}; });
 ok('the belly module is loaded and draws', !!r && r.done === true, r && r.done);
 ok('nothing of the world shows through inside the stomach (no backdrop pixel survives)', r.green == 0, r.green);
 ok('floor is pale pink, a blocked tile is a dark wall', r.floor[0] > 180 && r.floor[1] > 100 && r.wall[0] < 140 && r.wall[1] < 60, [r.floor, r.wall]);
 ok('without a grid it reports false, so the old overlay still draws', r.none === false);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.filter(e => !e.includes('Failed to load')).slice(0, 3)); await b.close(); })();
