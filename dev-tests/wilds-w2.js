// 25n: THE WILDS part W2: Saltgrass Flats (TOP view), every area a different view, the wandering dog (12 talks → Whistle), a reload
const L = require('./lib.js');
(async()=>{ for (const vp of [{width:1366,height:768}, {width:844,height:390}]) { const {b,p,errs,app} = await L.start({ctx:{viewport:vp, hasTouch:vp.width < 900}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 console.log('--- ' + vp.width + 'x' + vp.height);
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play; ' + s + ' })()');
 const K = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms || 60); await p.keyboard.up(k); await p.waitForTimeout(60); };
 await K('Enter'); await p.waitForTimeout(300);
 await p.evaluate(() => { const d = window.WLWilds._dbg(); if (d.S) d.S.opt = {auto:0}; });   // these checks press F themselves (auto attack has its own test: wilds-w3.js)
 let r = await D('const A = window.WLWilds.AREAS; return ["halt", "road", "flats"].map(k => A[k].view)'); ok('the three main areas each use a different view: flat, side, top', r.join() == 'flat,side,top', r);
 await D('q.go("road", {k:"gate", id:"east"}); q.P.x = 4300; return 1'); await p.waitForTimeout(300); r = await D('return {area:q.id, view:q.A.view, x:Math.round(q.P.x), y:Math.round(q.P.y), foes:q.foes.length}');
 ok('the east end of the Sunk Road now leads to Saltgrass Flats (TOP view) with enemies', r.area == 'flats' && r.view == 'top' && r.foes == 18, r);
 await D('q.foes.length = 0; return 1'); const y0 = r.y; await K('KeyS', 400); r = await D('return {y:q.P.y, fy:q.P.fy}'); ok('S walks DOWN the screen and you face that way', r.y > y0 + 30 && r.fy == 1, r);
 const x0 = await D('return q.P.x'); await K('KeyD', 300); r = await D('return q.P.x'); ok('D walks right', r > x0 + 20, r);
 await p.keyboard.down('KeyD'); await p.keyboard.down('KeyW'); await p.waitForTimeout(250); r = await D('return {fx:q.P.fx, fy:q.P.fy}'); await p.keyboard.up('KeyD'); await p.keyboard.up('KeyW'); ok('two keys walk on the diagonal', Math.abs(r.fx - .7071) < .01 && Math.abs(r.fy + .7071) < .01, r);
 r = await D('q.P.x = 240; q.P.y = 200; return 1'); await K('KeyD', 600); r = await D('return q.P.x'); ok('a rock stops you (it starts at x 260)', r < 258 && r > 245, r);
 await p.screenshot({path:'dev-tests/art/wilds-flats-' + vp.width + '.png'});
 r = await D('q.foes.push({i:90, k:"husk", x:600, y:340, hx:600, hy:340, dir:1, hp:8, mode:"idle", tm:0, hurt:0, ph:0}); q.P.x = 600; q.P.y = 365; q.P.fx = 0; q.P.fy = -1; q.P.cd = 0; q.P.inv = 9; const e = q.foes[q.foes.length - 1]; d.press("hit"); const up = 8 - e.hp; e.hp = 8; q.P.fy = 1; q.P.cd = 0; d.press("hit"); const down = 8 - e.hp; q.foes.length = 0; return {up, down}');
 ok('F hits the way you face: an enemy above you is hit facing up and not facing down', r.up > 0 && r.down == 0, r);
 r = await D('q.foes.push({i:91, k:"husk", x:700, y:300, hx:700, hy:300, dir:1, hp:8, mode:"idle", tm:0, hurt:0, ph:0}); q.P.x = 700; q.P.y = 302; q.P.inv = 0; q.P.hop = 0; d.S.hp = 5; return 1'); await p.waitForTimeout(200); r = await D('const hp = d.S.hp; q.foes.length = 0; return hp'); ok('an enemy that reaches you takes a heart', r == 4, r);
 // the dog
 r = await D('const dog = q.A.people[0]; return {id:dog.id, at:[dog.x, dog.y], ok:dog.roam.some(s => s[0] == dog.x && s[1] == dog.y), n:d.S.dogN}'); ok('the dog is at one of his nine spots', r.id == 'saltdog' && r.ok, r);
 let moved = 0; for (let i = 0; i < 12; i++) { const a = await D('const dog = q.A.people[0]; if (dog.tx != null) { dog.x = dog.tx; dog.y = dog.ty; dog.tx = null; } q.P.x = dog.x - 14; q.P.y = dog.y + 2; q.P.inv = 9; d.S.hp = 5; return [dog.x, dog.y]'); await p.waitForTimeout(150); await K('KeyE'); for (let k = 0; k < 4; k++) await K('KeyE', 40); const bb = await D('const dog = q.A.people[0]; return {t:dog.tx, n:d.S.dogN, p:!!d.panel}'); if (bb.t != null) moved++; if (i == 5) ok('after 6 talks: 6 counted, no ability yet, and he trots off each time', bb.n == 6 && !bb.p && moved == 6 && !(await D('return d.S.abil.dog || 0')), bb); }
 r = await D('return {n:d.S.dogN, abil:d.S.abil, saved:d.SV.slots[0].abil}'); ok('after 12 talks: the Whistle ability, saved', r.n == 12 && r.abil.dog == 1 && r.saved.dog == 1, r);
 r = await D('q.foes.length = 0; q.foes.push({i:92, k:"husk", x:q.P.x + 120, y:q.P.y, hx:0, hy:0, dir:1, hp:8, mode:"rest", tm:9, hurt:0, ph:0}); q.P.acd = 0; d.press("abil"); return {run:!!q.dogRun, acd:q.P.acd}'); await p.waitForTimeout(900); const hp = await D('return {left:q.foes.length ? q.foes[0].hp : -1, run:!!q.dogRun}');
 ok('R: the dog runs in and bites the nearest enemy for 6 (a Husk of 8 has 2 left); 8 seconds until the next', r.run && r.acd == 8 && hp.left == 2 && !hp.run, {r, hp});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(4000); await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); await K('Enter'); await p.waitForTimeout(300);
 r = await D('return {abil:d.S.abil, n:d.S.dogN, area:q.id}'); ok('after a reload the ability and the count are still there, and you are in the Flats', r.abil.dog == 1 && r.n == 12 && r.area == 'flats', r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); } })();
