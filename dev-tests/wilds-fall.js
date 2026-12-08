// 26n: THE WILDS: after a fall you do not walk off again while the key is still held; hand aim upward.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play; ' + s + ' })()');
 await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 let r = await D('d.S.cls = "mage"; d.S.hp = 5; q.go("road", {k:"spawn"}); q.foes.length = 0; return d.S.opt.auto'); ok('auto target is on', r == 1, r); await p.waitForTimeout(500);
 await p.keyboard.down('ArrowRight'); await p.waitForTimeout(200); r = await D('const x0 = q.P.x; q.P.y = q.A.h + 200; q.P.on = null; return x0'); await p.waitForTimeout(250);
 const a = await D('return {x:q.P.x, hold:!!q.P.hold, hp:d.S.hp}'); await p.waitForTimeout(900); const c = await D('return {x:q.P.x, hold:!!q.P.hold, hp:d.S.hp}');
 ok('fell with right still held: one heart gone, standing still', a.hold && c.hold && Math.abs(c.x - a.x) < 2 && c.hp == 4, {a, c});
 await p.keyboard.up('ArrowRight'); await p.waitForTimeout(300); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(400); await p.keyboard.up('ArrowRight'); r = await D('return {x:q.P.x, hold:!!q.P.hold}'); ok('let go, press again: you walk', !r.hold && r.x > c.x + 10, r);
 // hand aim: auto off, enemy straight above, hold up + F
 await p.keyboard.press('KeyT'); await D('q.foes.length = 0; q.foes.push({i:70, k:"moth", x:q.P.x, y:q.P.y - 80, hx:0, hy:0, lo:q.P.x, hi:q.P.x, dir:1, hp:30, mode:"", bob:0, t:0}); q.P.inv = 99; q.P.cd = 0; return 1');
 await p.keyboard.down('ArrowUp'); await p.waitForTimeout(80); await p.keyboard.press('KeyF'); await p.waitForTimeout(700); await p.keyboard.up('ArrowUp');
 r = await D('const e = q.foes.find(e => e.i == 70); return {hp:e ? e.hp : 0, auto:d.S.opt.auto}'); ok('auto off, hold up + F: the shot goes up and hits', r.hp < 30 && !r.auto, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
