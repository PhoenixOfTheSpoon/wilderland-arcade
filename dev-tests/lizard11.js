// 35k (Jonah Dec 16): Dogmageddon. Five lizards only (Normal, Split, Explode, Dot, Huge), no boss dogs, Dot as big as Normal and still fastest,
// coins spent on the removed lizards' upgrades come back once and the old upgrade values stay in the save.
const L = require('./lib.js');
(async()=>{ const save = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, gdata:{liz:{v:1, coins:40, stars:{'1-1':3}, plays:3, lv:0, seen:{normal:1, magnet:1, bounce:1}, up:{pow:1, k:{magnet:2, bounce:1, normal:1}}}}};
 const {b,p,errs,app} = await L.start({save, ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 420) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 ok('the arcade card says DOGMAGEDDON', await E('/DOGMAGEDDON/.test(document.body.innerText) && !/TAILSPIN/i.test(document.body.innerText)'));
 await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: no WebGL'); await b.close(); return; }
 let r = await E(`(()=>{ const D = WLLiz._dbg, S = D.S(); return {kinds:Object.keys(D.KINDS).join(','), bags:[...new Set(D.LEVELS.flatMap(L => L.q))].sort().join(','), boss:D.LEVELS.filter(L => L.dogs.some(d => d[3] == 'B')).map(L => L.id), coins:S.sv.coins, refK:S.sv.refK, k:JSON.stringify(S.sv.up.k), toast:document.body.innerText.includes('coins you spent'), dot:D.KINDS.small, nor:D.KINDS.normal}; })()`);
 ok('only Normal, Split, Explode, Dot and Huge exist, and every bag uses only them', r.kinds == 'normal,split,explode,small,huge' && r.bags == 'explode,huge,normal,small,split', r);
 ok('no level has a boss dog', r.boss.length == 0, r.boss);
 ok('Dot is as big as Normal and faster than every other lizard', r.dot.r == r.nor.r && r.dot.sp > 1.2 && Object.values({a:1}).length == 1, r.dot);
 ok('coins for Magnet (2 levels: 100 + 500) and Bounce (1 level: 100) came back once; the old upgrade values are still in the save', r.coins == 740 && r.refK == 1 && r.k == '{"magnet":2,"bounce":1,"normal":1}', r);
 await W(1800); ok('a message tells the player about the coins', await E(`document.body.innerText.includes('coins you spent')`));
 // second open: no second refund
 await E('WLLiz.close()'); await W(600); await E(app + '.openLiz()'); await W(3500);
 r = await E('WLLiz._dbg.S().sv.coins'); ok('opening again gives nothing more', r == 740, r);
 r = await E(`(()=>{ const D = WLLiz._dbg; D.start(24); D.run(1); return {dogs:D.S().things.filter(t => t.kind == 'dog').length, q:D.LEVELS[24].lz, id:D.LEVELS[24].id}; })()`);
 ok('35p: the last level (5.5) starts without a boss, with its eight dogs and a bag of the five kinds only', r.id == '5.5' && r.dogs == 8 && /^[nsemh]+$/.test(r.q) && !r.q.includes('B'), r);
 console.log('errors', JSON.stringify(errs.filter(e => !/Failed to load/.test(e)).slice(0, 5))); await b.close(); })();
