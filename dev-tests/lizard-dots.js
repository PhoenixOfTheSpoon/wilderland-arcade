// The aim dots must lie on the path the lizard really flies (Jonah, Dec 15: "cannon dots are inaccurate"). For three kinds with different speeds, with the
// cannon moved and turned: read the dots, fire, and compare the lizard's position after 5, 10, 15 ... physics steps with dot 1, 2, 3 ...
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 for (const [kind, yaw, power, cz] of [['normal', 0, .5, 0], ['small', .3, .7, 2], ['huge', -.4, .9, -3]]) {
   await E(`(()=>{ const D = WLLiz._dbg, S = D.S(); D.start(0); document.querySelector('[data-lz=gotit]') && document.querySelector('[data-lz=gotit]').click(); D.pick('${kind}'); S.cz = ${cz}; S.yaw = ${yaw}; S.power = ${power}; S.pitch = .25 + ${power}*.55; })()`); await W(250);
   const r = await E(`(()=>{ const D = WLLiz._dbg, S = D.S(); const dots = S.dots.slice(0, 8).map(d => [d.position.x, d.position.y, d.position.z]); D.fire(${yaw}, ${power}); const f = S.flying; let worst = 0; for (let i = 0; i < 8; i++) { D.run(5/60); const q = f.body.position; if (q.y < .5) break; worst = Math.max(worst, Math.hypot(q.x - dots[i][0], q.y - dots[i][1], q.z - dots[i][2])); } return {worst:Math.round(worst*1000)/1000, kd:f.kd}; })()`);
   ok(kind + ' lizard: the first 8 dots are within 0.08 of where it really flies', r.kd == kind && r.worst < .08, r); }
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 2)); await b.close(); })();
