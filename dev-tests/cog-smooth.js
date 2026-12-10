// 31h (Jonah: items jumped from the end of a right-facing belt to the bottom of an up-facing belt): items glide on a curve round a turn, with no jump between belts.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1200,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(1500);
 const r = await E(`(()=>{ const D = WLCog._dbg, DIRS = [[1,0],[0,1],[-1,0],[0,-1]], up = DIRS.findIndex(d => d[0] == 0 && d[1] == -1), right = DIRS.findIndex(d => d[0] == 1 && d[1] == 0);
   const A = {x:5, y:5, d:right}, B = {x:6, y:5, d:up}, Bt = {x:6, y:5, d:right};   // A (facing right) feeds B (facing up) from its left side
   const pos = (bb, it) => { const q = D.beltPos(bb, it); return [bb.x + .5 + q[0], bb.y + .5 + q[1]]; };
   const endA = pos(A, {p:1}), startB = pos(B, {p:0, e:[-1, 0]}), midB = pos(B, {p:.5, e:[-1, 0]}), endB = pos(B, {p:1, e:[-1, 0]}), mid = pos(Bt, {p:.5});
   let maxStep = 0, prev = startB; for (let i = 1; i <= 50; i++) { const q = pos(B, {p:i/50, e:[-1, 0]}); maxStep = Math.max(maxStep, Math.hypot(q[0] - prev[0], q[1] - prev[1])); prev = q; }
   return {endA, startB, midB, endB, mid, maxStep}; })()`);
 ok('leaving a right-facing belt and entering an up-facing one is the same spot (no jump)', Math.hypot(r.endA[0] - r.startB[0], r.endA[1] - r.startB[1]) < 1e-9, r);
 ok('round the turn it curves through the inside of the corner and leaves at the top edge', r.midB[0] < 6.5 && r.midB[1] < 5.5 && Math.abs(r.endB[0] - 6.5) < 1e-9 && Math.abs(r.endB[1] - 5) < 1e-9, r);
 ok('every little step round the curve is small (smooth)', r.maxStep < .05, r.maxStep);
 ok('a straight belt still goes straight through the middle', Math.abs(r.mid[0] - 6.5) < 1e-9 && Math.abs(r.mid[1] - 5.5) < 1e-9, r.mid);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
