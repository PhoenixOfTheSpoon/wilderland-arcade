// 26m: THE WILDS: the Salt Trader in Saltgrass Flats sells the Piercing Point (half damage through a Salt Crab's shell).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play; ' + s + ' })()');
 const K = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms || 60); await p.keyboard.up(k); await p.waitForTimeout(120); };
 await K('Enter'); await p.waitForTimeout(300); await K('KeyT');
 const crab = 'q.foes.length = 0; q.foes.push({i:70, k:"crab", x:q.P.x + 22, y:q.P.y, hx:0, hy:0, lo:q.P.x + 22, hi:q.P.x + 22, dir:-1, hp:500, mode:"", t:0}); q.P.inv = 99; q.P.dir = 1; q.P.fx = 1; q.P.fy = 0; q.P.cd = 0;';
 let r = await D('d.S.cls = "warrior"; d.S.cin = 100; q.go("flats", {k:"spawn"}); const t = q.A.people.find(x => x.id == "trader"); ' + crab + ' return !!t'); ok('the Salt Trader stands in Saltgrass Flats', r);
 await K('KeyF'); r = await D('const e = q.foes.find(e => e.i == 70); return 500 - e.hp'); ok('no Piercing Point: a hit on the shell does 1', r == 1, r);
 await D('q.foes.length = 0; const t = q.A.people.find(x => x.id == "trader"); q.P.x = t.x + 14; q.P.y = t.y + 4; return 1'); await p.waitForTimeout(300); await K('KeyE'); await p.waitForTimeout(300);
 r = await D('const P2 = W._dbg().panel; return P2 && P2.who'); ok('E next to him opens the shop', r == 'The Salt Trader', r); await K('KeyE'); await p.waitForTimeout(300); await K('KeyE'); await p.waitForTimeout(300); await K('KeyE'); await p.waitForTimeout(300);
 r = await D('return {buy:d.S.buy, cin:d.S.cin}'); ok('bought: 80 cinders paid, Piercing Point kept', r.buy && r.buy.pierce == 1 && r.cin == 20, r);
 await D('q.P.x += 260; return 1'); for (let i = 0; i < 3; i++) { if (await D('return !!W._dbg().panel')) await K('KeyE'); await p.waitForTimeout(300); }
 await D(crab + ' return 1'); await p.waitForTimeout(700); await K('KeyF'); r = await D('const e = q.foes.find(e => e.i == 70); return 500 - e.hp'); 
 const full = await D(crab + ' q.foes[0].dir = 1; return 1'); await p.waitForTimeout(700); await K('KeyF'); const r2 = await D('const e = q.foes.find(e => e.i == 70); return 500 - e.hp');
 const atk = await D('return W.tiers.atk(d.S).dmg*W.tiers.dmg(d.S)*W.statMul(d.S.st.edge, .1)'); ok('with it: a shell hit does half a normal hit (was 1)', r == Math.max(1, Math.round(Math.round(atk)/2)) && r > 1, {shell:r, normal:atk});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
