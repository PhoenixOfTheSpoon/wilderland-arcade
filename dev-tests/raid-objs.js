// raid floor objects (rune plates, braziers, bells, keys) always sit on open floor you can reach, in every room shape
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1100,height:760}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); for (let i=0;i<20;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 let n = 0, bad = [], shapes = new Set();
 for (let k = 0; k < 40; k++) { const r = await D(`d.W.mau = 1; SG.raidAdm.enter(${1 + (k % 10)}, ${k % 4}); const run = SG.run(), out = {n:0, shapes:[], bad:[]};
     run.plan.forEach((q, i) => { if (!'rblk'.includes(q.c)) return; SG.raidAdm.floor(i + 1); const F = SG.raidFloor(), o = F.obj, FW = 34, FH = 24, RX = Math.floor(d.p.x/48) - Math.floor(d.p.x/48 - 0) ; out.n++; out.shapes.push(q.shape);
       const rx = Math.round(F.spawn.x/48 - .5) - Math.floor(F.spawn.x/48 - (window.Arcade.snowFront ? window.Arcade.snowFront.RZ + 40 : 320)) ; const toL = z => ({x:Math.floor(z.x/48) - (window.Arcade.snowFront ? window.Arcade.snowFront.RZ + 40 : 320), y:Math.floor(z.y/48)}), V = (x, y) => x < 0 || y < 0 || x >= FW || y >= FH ? 1 : F.V[y*FW + x];
       const s0 = toL(F.spawn), seen = new Uint8Array(FW*FH), st = [s0]; seen[s0.y*FW + s0.x] = 1; while (st.length) { const c = st.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const x = c.x + dx, y = c.y + dy; if (x < 0 || y < 0 || x >= FW || y >= FH || seen[y*FW + x] || (V(x, y) >= 1 && V(x, y) <= 3)) continue; seen[y*FW + x] = 1; st.push({x, y}); } }
       for (const z of [...(o.plates || []), ...(o.br || []), ...(o.bells || []), ...(o.keys || [])]) { const l = toL(z); if (V(l.x, l.y) != 0 || !seen[l.y*FW + l.x]) out.bad.push([q.c, q.shape, l.x, l.y, V(l.x, l.y)]); } }); SG.leaveRun && SG.leaveRun(); return out`);
   n += r.n; r.shapes.forEach(s => shapes.add(s)); bad.push(...r.bad); }
 ok('every rune plate, brazier, bell and key is on reachable open floor (' + n + ' floors, room shapes ' + [...shapes].sort().join(',') + ')', bad.length == 0 && n > 20, bad.slice(0, 8));
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
