// 35j: ropes are drawn in the replay (Jonah Dec 16: "during replay ropes don't load"), including a rope that was cut during the shot.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 420) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: no WebGL'); await b.close(); return; }
 const lv = await E(`WLLiz._dbg.LEVELS.findIndex(l => l.id == '4.2')`);
 const r = await E(`(()=>{ const D = WLLiz._dbg; D.start(${lv}); D.run(1); const S = D.S(); const n0 = S.ropes.length; D.fire(-.9, .2); D.run(.6); const r0 = S.ropes[0]; if (r0) { const i = S.cons.indexOf(r0.c); S.world.removeConstraint(r0.c); S.cons.splice(i, 1); S.scene.remove(r0.mesh); S.ropes.splice(S.ropes.indexOf(r0), 1); } D.run(.6); for (let k = 0; k < 3 && D.dogsLeft(); k++) { D.knockAll(); D.run(1.1); }   /* 35p: 4.2 has a hard-hat dog (two knocks) */
   const started = D.replay(); D.runReplay(.02); const vis0 = S.rp ? S.rp.rm.filter(m => m.visible && m.parent).length : -1; for (let i = 0; i < 400 && S.rp; i++) D.runReplay(.05); const left = S.scene.children.filter(m => m.geometry && m.geometry.type == 'CylinderGeometry' && m.material && m.material.color && m.material.color.getHex() == 0x5a4326).length;
   return {n0, started, vis0, ropesNow:S.ropes.length, left}; })()`);
 ok('a level with ropes replays with its ropes drawn, also one cut during the shot', r.n0 > 0 && r.started && r.vis0 >= r.n0, r);
 ok('after the replay only the live ropes are left in the scene', r.left == r.ropesNow, r);
 console.log('errors', JSON.stringify(errs.filter(e => !/Failed to load/.test(e)).slice(0, 5))); await b.close(); })();
