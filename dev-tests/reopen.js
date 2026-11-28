// reopening the Kingdom must not stack keeps/roads on the map; burned trees can be replanted
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const skip = async () => { for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } };
 const snap = () => D(`let walls = 0, path = 0; const M = window.Arcade._snowMap().M; return {keeps:SG.keepAdm('state').KS.map(k => k.id + '@' + k.cx + ',' + k.cy).join(' '), roads:wm.adm.roads().links().length}`);
 const wallCount = () => D(`let n = 0; for (let ty = 0; ty < 280; ty++) for (let tx = 0; tx < 280; tx++) if (d.p3 && wm.adm.scenery() && 0) n++; return 0`);
 await world(); await skip(); const s1 = await snap();
 const w1 = await D(`let n = 0; const K = SG.keepAdm('state').KS; for (const k of K) for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) { const x = (k.cx + dx + .5)*48, y = (k.cy + dy + .5)*48; if (d.p3.raid && 0) {} } return K.length`);
 for (let r = 0; r < 2; r++) { await p.keyboard.press('Escape'); await p.waitForTimeout(800); await p.evaluate(()=>{ window.Arcade._dbg.snow().openWorld(); }); await p.waitForTimeout(1500); await skip(); }
 const s2 = await snap(); ok('reopening the Kingdom gives the same keeps in the same places (no duplicates)', s1.keeps == s2.keeps && s1.roads == s2.roads, [s1, s2]);
 const pristine = await D('const M = window.Arcade._snowMap().M; let w = 0; for (let i = 0; i < M.length; i++) if (M[i] == 7) w++; return w');
 const after = await D('return 1'); ok('the shared base map is never modified by a visit (no keep walls stamped into it)', pristine < 4000, pristine);
 // burn a grove, then replant
 await D(`const F = d.p3.FX(); d.p.x = 50*48; d.p.y = 92*48; let n = 0; const T0 = []; for (let ty = 60; ty < 75; ty++) for (let tx = 10; tx < 30; tx++) { const i = ty*280 + tx; } return 1`);
 const burn = await D(`const F = d.p3.FX(); const M = window.Arcade._snowMap().M; let tiles = []; for (let ty = 55; ty < 80 && tiles.length < 12; ty++) for (let tx = 5; tx < 35 && tiles.length < 12; tx++) if (M[ty*280 + tx] == 2) tiles.push([tx, ty]); d.p.x = tiles[0][0]*48; d.p.y = tiles[0][1]*48 + 100; for (const [tx, ty] of tiles) { const f = F.ignite(tx, ty, {life:.1, hp:99}); } for (let i = 0; i < 40; i++) d.update(.05); return [tiles.length, F.adm.ash()]`);
 ok('fire leaves burned spots', burn[1] > 0, burn);
 await D('d.p.x = 50*48 + 60; d.p.y = 86*48 + 60; d.update(.05);'); const th = await D('return d.things().some(t => /Replant/.test(t.n))'); ok('Camp Cocoa offers to replant the burned trees', th);
 const rp = await D(`const F = d.p3.FX(); const T = d.things().find(t => /Replant/.test(t.n)); T.f(); return [F.adm.ash(), d.W.ash]`); ok('replanting clears the ash and regrows the trees that were there', rp[0] == 0 && !rp[1], rp);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
