// 24g: Prize Counter multiplier auto-buy (setting, off by default; ≤ a quarter of tickets per tick; cheapest first; survives reload)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({tickets:1e6, mult:{}})`); await p.waitForTimeout(3500);
 let r = await p.evaluate(app + `.P.tickets`); ok('off by default: nothing is bought', r == 1e6, r);
 await p.evaluate(app + `.openShopTab('mult')`); await p.waitForTimeout(600);
 r = await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => /These upgrades: OFF|Machine multipliers: OFF/.test(x.textContent)); bs.forEach(x => x.click()); return bs.length; });
 ok('the Multipliers tab has the two Auto-buy switches', r == 2, r);
 await p.waitForTimeout(3600);
 r = await p.evaluate(`(()=>{ const P = ${app}.P, m = P.mult||{}, g = m.game||{}; return {t:P.tickets, glob:m.global|0, games:Object.values(g).reduce((a,b)=>a+b,0), on:P.autoMult}; })()`);
 ok('it buys upgrades and machine levels, spending at most a quarter per tick', r.t >= 1e6*.75 - 1 && r.t < 1e6 && r.glob > 0 && r.games > 0, r);
 await p.waitForTimeout(400); await p.screenshot({path:'dev-tests/art/auto-mult.png'});
 await p.evaluate(app + '.persist(true)'); await p.reload(); await p.waitForTimeout(3000);
 r = await p.evaluate(app + '.P.autoMult'); ok('the setting survives a reload', r && r.u && r.m, r);
 await p.evaluate(app + `.setP({autoMult:{u:false, m:false}}); ` + app + `.setP({tickets:5e5})`); await p.waitForTimeout(3500);
 r = await p.evaluate(app + '.P.tickets'); ok('switched off: stops buying', r == 5e5, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
