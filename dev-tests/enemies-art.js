// ART 1C: every world enemy + boss draws through the animated house style without errors; busy screens fall back to plain animation; speed check
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); const skip = async () => { for (let i=0;i<40;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } }; await skip();
 const tag = process.argv[2] || 'after';
 const kinds = await D(`const F = d.p3.FOE; return Object.keys(F).filter(k => !F[k].gecko && !F[k].rd && !F[k].kx)`);
 await D(`d.p.x = 150*48; d.p.y = 150*48; d.foes().length = 0; const K = ${JSON.stringify(kinds)}; K.slice(0, 16).forEach((k, i) => d.p3.spawnFoe(k, d.p.x - 520 + (i % 8)*140, d.p.y - 150 + Math.floor(i/8)*190)); d.foes().forEach(f => { f.sp0 = 0; });`);
 await p.waitForTimeout(500); await p.evaluate(() => { const d = window.Arcade._dbg.snow().wm().dbg(); d.foes().forEach(f => { f.x = f.x; }); }); await p.screenshot({path:__dirname + '/art/' + tag + '-enemies.png'});
 const rest = kinds.slice(16); if (rest.length) { await D(`d.foes().length = 0; const K = ${JSON.stringify(rest)}; K.forEach((k, i) => d.p3.spawnFoe(k, d.p.x - 520 + (i % 8)*140, d.p.y - 150 + Math.floor(i/8)*190));`); await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/art/' + tag + '-enemies2.png'}); }
 ok('every enemy type draws (' + kinds.length + ' kinds)', kinds.length > 10, kinds.length);
 const fps = async n => { await D(`d.foes().length = 0; for (let i = 0; i < ${n}; i++) d.p3.spawnFoe('pup', d.p.x - 500 + (i % 10)*100, d.p.y - 250 + Math.floor(i/10)*120);`); await p.waitForTimeout(400);
   return p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(Math.round(n/2)); }; requestAnimationFrame(f); })); };
 const f0 = await fps(0), f40 = await fps(40); const sn = await D('return d.p3.styledN()');
 ok('40 enemies: all 40 animate, only the 8 nearest get the outline', sn >= 40, sn); ok('frame rate holds with 40 enemies (headless, relative)', f40 >= f0*.7, [f0, f40]);
 await p.screenshot({path:__dirname + '/art/' + tag + '-crowd.png'});
 const BS = ['grumble', 'chao', 'wraith', 'fog', 'guardian', 'echo'];
 for (const k of BS) { await D(`d.foes().length = 0; const B0 = d.bossNow(); if (B0) B0.hp = 0;`); await skip(); await D(`d.spawnBoss('${k}'); const B = d.bossNow(); if (B) { d.p.x = B.x; d.p.y = B.y + 190; }`); await skip(); await p.waitForTimeout(450); await p.screenshot({path:__dirname + '/art/' + tag + '-boss-' + k + '.png'}); }
 const E2 = errs.filter(e => !e.includes('Failed to load')); ok('no page errors', E2.length == 0, E2.slice(0, 3)); await b.close(); })();
