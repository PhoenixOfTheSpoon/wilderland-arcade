// 24p: tickets stuck at the number limit must not make auto Rebirth fire over and over (it restarted the open game every time)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({rbPopOff:true, autoRb:true, rebirths:2000, road:{v:1, got:Object.fromEntries(window.WLR.miles(2000).map(n => [n, 1]))}})`); await p.waitForTimeout(500);
 const rb0 = await p.evaluate(app + '.P.rebirths');
 await p.evaluate(`(async () => { for (let i = 0; i < 40; i++) { ${app}.setP({tickets:Number.MAX_VALUE}); await new Promise(r => setTimeout(r, 100)); } })()`); await p.waitForTimeout(800);
 let r = await p.evaluate(app + '.P.rebirths'); ok('maxed-out tickets on the floor: one auto Rebirth, not a chain (4 s of maxed tickets)', r - rb0 == 1, {before:rb0, after:r});
 await p.evaluate(app + `.open('2048')`); await p.waitForTimeout(1500); const rb1 = await p.evaluate(app + '.P.rebirths');
 await p.evaluate(app + `._autoRbAt = 0`); await p.evaluate(`(async () => { for (let i = 0; i < 30; i++) { ${app}.setP({tickets:Number.MAX_VALUE}); await new Promise(r => setTimeout(r, 100)); } })()`); await p.waitForTimeout(500);
 r = await p.evaluate(`({rb:${app}.P.rebirths, game:${app}.state.game})`); ok('inside a game, auto Rebirth waits (the game is not restarted)', r.rb == rb1 && r.game == '2048', {rb1, ...r});
 await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(1200);
 r = await p.evaluate(app + '.P.rebirths'); ok('…and it happens when you leave the game', r == rb1 + 1, {rb1, now:r});
 r = await p.evaluate(app + `.setP({tickets:Number.MAX_VALUE}); ` + app + `.checkRebirth(true); ` + app + '.P.rebirths'); await p.waitForTimeout(300); const r2 = await p.evaluate(app + '.P.rebirths');
 ok('the Rebirth button still works right away', r2 >= rb1 + 2, {r2});
 await p.evaluate(app + '.openSettings()'); await p.waitForTimeout(300);
 const setSl = v => p.evaluate(v => { const row = [...document.querySelectorAll('.wlq-row')].find(x => /Auto Rebirth speed/.test(x.textContent)); const r = row.querySelector('input[type=range]'); r.value = v; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); return row.querySelector('b:last-child').textContent; }, v);
 const labs = []; for (const v of [0, 1, 100]) { labs.push(await setSl(v)); labs.push(await p.evaluate(app + '.P.rbEvery')); }
 ok('Settings → Auto Rebirth speed slider: Instant, 0.1 s … 10 min', JSON.stringify(labs) == JSON.stringify(['Instant', 0, '0.1 s', 0.1, '10 min', 600]), labs);
 await setSl(100); await p.evaluate(app + `._autoRbAt = Date.now() - 20000`); const a0 = await p.evaluate(app + '.P.rebirths');
 await p.evaluate(app + `.setP({tickets:Number.MAX_VALUE})`); await p.waitForTimeout(1500); let a1 = await p.evaluate(app + '.P.rebirths');
 ok('at 10 min: no auto Rebirth 20 s after the last one', a1 == a0, {a0, a1});
 await setSl(0); await p.evaluate(app + `._autoRbAt = Date.now()`); await p.evaluate(app + `.setP({tickets:Number.MAX_VALUE})`); await p.waitForTimeout(800); a1 = await p.evaluate(app + '.P.rebirths');
 ok('at Instant: auto Rebirth right away', a1 > a0, {a0, a1});
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
