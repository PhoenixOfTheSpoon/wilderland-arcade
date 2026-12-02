// THE UNMAPPED art pass part 1 (snow-um-art.js): the Blank as torn map paper
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world();
 const r = await p.evaluate(() => { const U = window.ARC.snowUmArt; if (!U) return null; const TS = 48, c = document.createElement('canvas'); c.width = c.height = TS*5; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
   const isB = (x, y) => x == 2 && y == 2; U.blank(g, 1, 2, 2, TS, isB); const px = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data);
   let dark = 0; const d = g.getImageData(2*TS - 2, 2*TS - 2, TS + 4, TS + 4).data; for (let i = 0; i < d.length; i += 4) if (d[i] < 90 && d[i + 1] < 80) dark++;
   const mid = px(2*TS + 30, 2*TS + 30), out = px(TS, TS);
   g.beginPath(); g.arc(60, 60, 30, 0, 7); let rimOk = true; try { U.rim(g, 1); } catch (e) { rimOk = false; }
   return {mid, out, dark, rimOk, blob:U.BLOB}; });
 ok('the art module is loaded', !!r);
 ok('a Blank tile is warm paper, clearly not snow white (and the world outside it is untouched)', r.mid[0] > 215 && r.mid[2] < 200 && r.mid[0] - r.mid[2] > 35 && r.out.join() == '255,255,255,255', [r.mid, r.out]);
 ok('a Blank tile next to the world gets an inked torn edge', r.dark > 150, r.dark);
 ok('the roaming Blank has a warmer sheet and a rim', r.rimOk && /240,228,196/.test(r.blob), r.blob);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.filter(e => !e.includes('Failed to load')).slice(0, 3)); await b.close(); })();
