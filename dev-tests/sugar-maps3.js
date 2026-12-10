// 31r: Sugar Siege terrain stage 4: the 24 levels on layout 3 (sugar-maps3.js). New runs use it; saved runs keep layout 2. On every level: new ground
// that fits the name, every Broccoli Field reaches the keep for walkers, swimmers and tanks, keep and spawn areas clear, no candy crystal by a bridge,
// enough build spots, and the road not much longer than before.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), X = window.WLSugar.X, Z = window.WLSugar.terr; ' + s + ' })()');
 let r = await S(`d.startLevel(4, 'normal'); return {gv:d.R.gv, lgv:d.L.gv, newT:[...d.L.T].filter(v => v >= 8).length};`);
 ok('a new run uses layout 3 (and has the new ground)', r.gv == 3 && r.lgv == 3 && r.newT > 10, r);
 r = await S(`const snap = JSON.parse(JSON.stringify(d.R)); snap.gv = 2; d.startLevel(4, 'normal', snap); return {gv:d.L.gv, newT:[...d.L.T].filter(v => v >= 8).length};`);
 ok('a run saved before this update (layout 2) loads exactly as before: no new ground under it', r.gv == 2 && r.newT == 0, r);
 r = await S(`const out = []; for (let n = 1; n <= 24; n++) { const L2 = d.genLevel(n, 3), GW = d.GW, GH = d.GH, KY = d.KY, cnt = {}; for (const v of L2.T) if (v >= 8) cnt[v] = (cnt[v] || 0) + 1;
     const FN = d.field(L2, false), FT = d.field(L2, true), FS = Z.hasSwim(L2) ? d.field(L2, 'swim') : FN, reach = L2.sp.every(s => FN[s.y*GW + s.x] < 1e8 && FT[s.y*GW + s.x] < 1e8 && FS[s.y*GW + s.x] < 1e8);
     let keep = true; for (let y = KY - 3; y <= KY + 3; y++) for (let x = 0; x <= 6; x++) if (L2.T[y*GW + x] >= 8) keep = false;
     const spawnOk = L2.sp.every(s => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = s.x + dx, y = s.y + dy; if (x < 0 || y < 0 || x >= GW || y >= GH) continue; const v = L2.T[y*GW + x]; if (v != 0 && v != 3) return false; } return true; });
     let crysBridge = 0; for (let i = 0; i < L2.T.length; i++) if (L2.T[i] == 3) { const x = i % GW, y = Math.floor(i/GW); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (L2.T[(y + dy)*GW + x + dx] == 15) crysBridge++; }
     const spotsBad = L2.spots.filter(s => { if (s.gate) return false; const v = L2.T[s.y*GW + s.x]; return !(v == 0 || v == 3 || v == 6 || (v >= 8 && Z.build(v))); }).length;
     const L1 = d.genLevel(n, 2), F1 = d.field(L1, false), s0 = L1.sp[0], len1 = F1[s0.y*d.GW + s0.x], L3 = d.genLevel(n, 3), F3 = d.field(L3, false), len3 = F3[L3.sp[0].y*d.GW + L3.sp[0].x];
     out.push({n, cnt, reach, keep, spawnOk, crysBridge, spots:L2.spots.length, spotsBad, ratio:+(len3/len1).toFixed(2), forest:window.WLSugar.forest.isForest(L2), sameSp:JSON.stringify(L1.sp) == JSON.stringify(L3.sp)}); } window.__m3 = out; return out.length;`);
 const all = await S('return window.__m3;');
 ok('every level has new ground (at least 15 new tiles)', all.every(o => Object.values(o.cnt).reduce((a, v) => a + v, 0) >= 15), all.map(o => o.n + ':' + Object.values(o.cnt).reduce((a, v) => a + v, 0)).join(' '));
 ok('every Broccoli Field reaches the keep on every level, for walkers, tanks and swimmers', all.every(o => o.reach), all.filter(o => !o.reach).map(o => o.n));
 ok('the keep area and every spawn corner stay clear', all.every(o => o.keep && o.spawnOk), all.filter(o => !o.keep || !o.spawnOk).map(o => o.n));
 ok('no candy crystal right next to a bridge', all.every(o => !o.crysBridge), all.filter(o => o.crysBridge).map(o => o.n));
 ok('the Broccoli Fields are where they were (same spawn points as layout 2)', all.every(o => o.sameSp), all.filter(o => !o.sameSp).map(o => o.n));
 ok('every level has at least 9 build spots, all on ground you can build on (Taffy Gates sit on the road, as always)', all.every(o => o.spots >= 9 && !o.spotsBad), all.map(o => o.n + ':' + o.spots + (o.spotsBad ? '!' + o.spotsBad : '')).join(' '));
 ok('the road from the first field is never much longer than before (at most 1.8x)', all.every(o => o.ratio <= 1.8), all.map(o => o.n + ':' + o.ratio).join(' '));
 const byN = n => all.find(o => o.n == n).cnt, most = n => +Object.entries(byN(n)).sort((a, b) => b[1] - a[1])[0][0];
 ok('the ground fits the names: Beetroot Bog is mostly caramel bog, Peppermint Peaks and Marshmallow Moor snow, Rock Candy Ruins candy crystal, Sherbet Shore sand', most(9) == 9 && most(13) == 10 && most(10) == 10 && most(17) == 15 && most(7) == 13, {9:byN(9), 13:byN(13), 17:byN(17), 7:byN(7)});
 ok('Toffee Thicket, Pumpkin Patch Panic, Cabbage Court and Last Lollipop have Lollipop Forest groves', [11, 15, 18, 23].every(n => all.find(o => o.n == n).forest), [11, 15, 18, 23].map(n => all.find(o => o.n == n).forest));
 ok('swimmers have chocolate streams on Candy Corn Creek, Fudge Falls and Cocoa Cliffs', [2, 8, 19].every(n => (byN(n)[12] || 0) > 5), [2, 8, 19].map(n => byN(n)[12]));
 // play a few seconds of a real wave on a forest level
 r = await S(`d.startLevel(23, 'normal'); d.startWave(); for (let i = 0; i < 400; i++) d.update(.05); return {e:d.enemies.length, ok:true};`);
 ok('a wave runs on Last Lollipop (layout 3) with no error', r.ok, r);
 await p.waitForTimeout(600); await p.screenshot({path:'dev-tests/art/sugar-maps3-23.png'});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); })();
