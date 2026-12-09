// 28q: THE WILDS lamp room (Jonah: "the lamp never lights the bottom and you can't attack him from the bottom"): Aurel can be hit from every lane; both lanes of a double strike stay lit; the second lane goes to a dark lamp.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play, BO = W.boss, B = BO.state(); ' + s + ' })()');
 const K = async k => { await p.keyboard.down(k); await p.waitForTimeout(60); await p.keyboard.up(k); await p.waitForTimeout(90); }; const W8 = ms => p.waitForTimeout(ms);
 await K('Enter'); await W8(300); await D('d.S.opt = {auto:0}; d.S.hp = 99; q.go("lamp", {k:"gate", id:"west"}); return 1'); await W8(500);
 ok('the lamp room, phase 3', await D('return q.id == "lamp" && B.ph == 3'));
 const swing = async (lane, auto) => { await D('B.st = "rest"; B.tm = 99; B.stag = 0; q.P.x = B.e.x - 20; q.P.lane = ' + lane + '; q.P.y = q.A && WLWilds.LANES[' + lane + ']; q.P.dir = 1; q.P.cd = 0; d.S.opt = {auto:' + (auto ? 1 : 0) + '}; return 1'); await W8(300); const h0 = await D('return B.hp'); if (!auto) for (let i = 0; i < 4; i++) await K('KeyJ'); else await W8(1500); await D('d.S.opt = {auto:0}; return 1'); return h0 - await D('return B.hp'); };
 for (const [l, n] of [[0, 'top'], [1, 'middle'], [2, 'bottom']]) { const dmg = await swing(l); ok('a real J hits him from the ' + n + ' lane', dmg > 0, dmg); }
 ok('auto attack finds him from the bottom lane', (await swing(2, true)) > 0);
 // the bow / shots from the bottom lane
 ok('a shot from the bottom lane hits him', await D('B.stag = 0; const h0 = B.hp; q.P.lane = 2; q.P.y = 232; q.P.x = B.e.x - 60; q.shots.push({x:B.e.x - 30, y:232 - 14, vx:300, vy:0, left:200, d:6, hit:{}}); return h0') > await (async () => { await W8(300); return D('return B.hp'); })());
 // a double strike: both lanes stay lit, standing in the second one lights it
 await D('B.lit = [0, 0, 0]; B.n = 0; B.st = "rest"; B.tm = .05; q.P.lane = 1; q.P.y = 204; q.P.x = 150; q.P.inv = 9; d.S.hp = 99; return 1'); await W8(250);
 let r = await D('return {st:B.st, lane:B.lane, lane2:B.lane2}'); ok('a double strike from the middle picks two lanes (one stays safe)', r.st == 'aim' && r.lane == 1 && (r.lane2 == 0 || r.lane2 == 2), r);
 const l2 = r.lane2; await W8(1100); r = await D('return {lit:B.litLane, lit2:B.litLane2, lamps:B.lit.slice()}'); ok('both struck lanes stay lit', r.lit == 1 && r.lit2 == l2 && r.lamps[1] == 1, r);
 await D('q.P.lane = ' + l2 + '; return 1'); await W8(400); r = await D('return B.lit.slice()'); ok('stepping into the second lit lane lights its lamp', r[l2] == 1, r);
 await D('B.lit = [1, 1, 0]; B.n = 0; B.st = "rest"; B.tm = .05; q.P.lane = 0; q.P.y = 176; return 1'); await W8(250); r = await D('return {lane:B.lane, lane2:B.lane2}');
 ok('with only the bottom lamp dark, a double strike from the top lane strikes the bottom lane (the middle stays safe)', r.lane == 0 && r.lane2 == 2, r);
 await W8(1100); await D('q.P.lane = 2; q.P.y = 232; return 1'); await W8(400); r = await D('return {lamps:B.lit.slice(), stag:B.stag > 0}'); ok('then the bottom lamp lights and he is dazed', r.lamps[2] == 1 && r.stag, r);
 
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
