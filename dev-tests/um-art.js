// THE UNMAPPED art pass part 1 (snow-um-art.js): the Blank as torn map paper
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world();
 const r = await p.evaluate(() => { const U = window.Arcade.snowUmArt; if (!U) return null; const TS = 48, c = document.createElement('canvas'); c.width = c.height = TS*5; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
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
// A7d2: THE UNDRAWN's three forms draw without error and differ from each other
(async()=>{ const {b, p, errs} = await L.start({ctx:{viewport:{width:900, height:500}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const r = await p.evaluate(() => { const U = window.Arcade.snowUmArt, out = []; for (let f = 1; f <= 3; f++) { const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); U.undrawn(g, {x:150, y:190, ph:2}, 1.5, f); const d = g.getImageData(0, 0, 300, 300).data; let n = 0, red = 0, sum = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 40) { n++; sum = (sum + d[i]*3 + d[i + 1]*5 + d[i + 2]*7 + i) % 1000003; if (d[i] > 180 && d[i + 1] < 90 && d[i + 2] < 80) red++; } } out.push({n, red, sum}); } return out; });
 ok('the three forms of THE UNDRAWN all draw', r.every(q => q.n > 3000), r.map(q => q.n));
 ok('each form is a different drawing (the Second Page is the widest, the Last Draft has red corrections)', r[0].sum != r[1].sum && r[1].sum != r[2].sum && r[1].n > r[0].n*1.5 && r[2].red > r[0].red + 100, r);
 ok('no errors (forms)', errs.filter(e => !e.includes('Failed to load')).length == 0); await b.close(); })();
// A7d3: the eight old friends have a face
(async()=>{ const {b, p, errs} = await L.start({ctx:{viewport:{width:900, height:500}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const r = await p.evaluate(() => { const U = window.Arcade.snowUmArt, P = window.Arcade.snowPortraits || {}, sums = []; for (let i = 0; i < 8; i++) { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); P['umf' + i] && P['umf' + i](g, 80, 80, 1); const d = g.getImageData(0, 0, 160, 160).data; let n = 0, sum = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 40) { n++; sum = (sum + d[k]*3 + d[k + 1]*5 + d[k + 2]*7 + k) % 1000003; } sums.push(n > 1500 ? sum : -1); } return {sums, names:U.FRIENDS.map(f => f.n)}; });
 ok('all eight old friends have a dialogue portrait, each one different', r.sums.every(s => s >= 0) && new Set(r.sums).size == 8, r.sums);
 ok('their names match the visits (Ilsa Marrow … Stargazer Odile Marrow)', r.names.length == 8 && r.names[0] == 'Ilsa Marrow' && r.names[2] == 'Tamsin' && r.names[7] == 'Stargazer Odile Marrow', r.names);
 ok('no errors (friends)', errs.filter(e => !e.includes('Failed to load')).length == 0); await b.close(); })();
