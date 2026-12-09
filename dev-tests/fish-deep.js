// 27l: Fishing Hole: "Come up" must move the depth on a 7e54 m line even when a reel speed was typed in the box.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), F = 'Arcade._dbg.fishDeep';
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.open("fishing")'); await W(1500); await p.keyboard.press('Space'); await W(600);
 await E(F + '.G({reelMS:500, sinkMS:500}); ' + F + '.deep(7.4e54, 2.53e53)'); let s = await E(F + '.st()');
 ok('set up: 2.53e53 of 7.4e54 m, a typed speed of 500 m/s', s.phase == 'drop' && s.depth >= 2.53e53 && s.depth < 3e53 && s.maxD == 7.4e54, s);
 ok('the typed speed is lifted to the 40 second floor on this line', s.reel == 7.4e54/40 && s.sink == 7.4e54/40, [s.reel, s.sink]);
 await W(700); const d1 = (await E(F + '.st()')).depth; ok('sinking moves the depth', d1 > 2.53e53, d1);
 await E(F + '.up()'); await W(800); s = await E(F + '.st()'); ok('Come up: the depth goes down', s.phase == 'reel' && s.depth < d1, [d1, s.depth]);
 let done = false; for (let i = 0; i < 30 && !done; i++) { await W(500); s = await E(F + '.st()'); done = s.phase != 'reel'; } ok('and it reaches the surface (under 15 s from here)', done, s);
 // a short line is exactly as before
 await E(F + '.G({reelMS:12, sinkMS:10}); ' + F + '.deep(5000, 0)'); s = await E(F + '.st()'); ok('a 5,000 m line keeps the typed speeds', s.reel == 12 && s.sink == 10, [s.reel, s.sink]);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
