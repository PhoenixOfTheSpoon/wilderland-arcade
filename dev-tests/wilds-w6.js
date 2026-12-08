// 25x: THE WILDS: three more enemy kinds (Salt Crab, Bell Crow, Wick Thief) and where they live
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play; ' + s + ' })()');
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); await D('d.S.opt = {auto:0}; return 1');
 let r = await D('const A = W.AREAS, kinds = k => [...new Set(A[k].foes.map(f => f[0]))].sort().join(); return {road:kinds("road"), flats:kinds("flats"), mill:kinds("mill"), yard:kinds("yard"), art:["crab", "crow", "thief"].every(k => typeof W.art.FOE[k] == "function")}');
 ok('six kinds of enemy now, each area with its own mix, all with their own drawing', r.art && /crab/.test(r.road) && /crow/.test(r.flats) && /thief/.test(r.flats) && /crab/.test(r.mill) && /thief/.test(r.yard), r);
 await D('q.go("flats", {k:"spawn"}); q.foes.length = 0; return 1'); await p.waitForTimeout(200);
 r = await D('const mk = (k, x, y, dir) => { const e = {i:60 + q.foes.length, k, x, y, hx:x, hy:y, dir, hp:W.FOES[k].hp, mode:"rest", tm:99, hurt:0, ph:0}; q.foes.push(e); return e; }; const P = q.P; P.x = 400; P.y = 300; const c = mk("crab", 430, 300, -1); q.hitFoe(c, 5); const front = 12 - c.hp; c.hp = 12; c.dir = 1; q.hitFoe(c, 5); const back = 12 - c.hp; q.foes.length = 0; return {front, back}');
 ok('Salt Crab: a hit on the side it faces does 1; from behind it does full damage', r.front == 1 && r.back == 5, r);
 await p.screenshot({path:'dev-tests/art/wilds-newfoes.png'});
 r = await D('const P = q.P; d.S.cin = 20; d.S.hp = 5; P.inv = 0; P.hop = 0; const e = {i:77, k:"thief", x:P.x + 4, y:P.y, hx:P.x, hy:P.y, dir:1, hp:6, mode:"idle", tm:0, hurt:0, ph:0}; q.foes.push(e); return 1'); await p.waitForTimeout(700);
 r = await D('const e = q.foes[0]; return {cin:d.S.cin, hp:d.S.hp, loot:e.loot, flee:e.flee > 0, away:Math.hypot(e.x - q.P.x, e.y - q.P.y) > 20}'); ok('Wick Thief: takes 5 cinders, not a heart, and runs', r.cin == 15 && r.hp == 5 && r.loot == 5 && r.flee && r.away, r);
 r = await D('const e = q.foes[0]; q.hitFoe(e, 99); return {cin:d.S.cin}'); ok('catch it: its own 12 cinders, plus what it took twice over (15 + 12 + 10)', r.cin == 37, r);
 r = await D('const P = q.P; P.x = 400; P.y = 300; P.inv = 99; const e = {i:78, k:"crow", x:520, y:300, hx:520, hy:300, dir:-1, hp:7, mode:"idle", tm:0, hurt:0, ph:0}; q.foes.length = 0; q.foes.push(e); return 1'); await p.waitForTimeout(250); const m1 = await D('return q.foes[0].mode'); await p.waitForTimeout(900); const m2 = await D('return {mode:q.foes[0].mode, x:Math.round(q.foes[0].x)}');
 ok('Bell Crow: glows first (a warning), then dives in a straight line', m1 == 'tele' && (m2.mode == 'run' || m2.mode == 'rest') && m2.x < 500, {m1, m2});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();
