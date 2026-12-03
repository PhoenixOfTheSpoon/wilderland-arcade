// 24k: "Turn off rebirth notifications" on the Rebirth pop-up; back on in Settings
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const rebirth = async () => { await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({tickets:window.WLP.rebirthNeed(${app}.P) * 2}); ` + app + `.checkRebirth(true)`); await p.waitForTimeout(1500); };
 await rebirth(); let r = await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].find(x => x.textContent == 'Turn off rebirth notifications'); return {pop:/REBIRTH #1/.test(document.body.innerText), btn:!!bt}; });
 ok('the Rebirth pop-up has a Turn off rebirth notifications button', r.pop && r.btn, r);
 await p.screenshot({path:'dev-tests/art/rebirth-quiet.png'});
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == 'Turn off rebirth notifications').click()); await p.waitForTimeout(800);
 r = await p.evaluate(app + '.P.rbPopOff'); ok('pressing it turns them off', r === true, r);
 await rebirth(); r = await p.evaluate(`({n:${app}.P.rebirths, pop:/REBIRTH #2/.test(document.body.innerText)})`); ok('the next Rebirth still happens, with no pop-up or message', r.n == 2 && !r.pop, r);
 await p.evaluate(app + '.openSettings()'); await p.waitForTimeout(300);
 r = await p.evaluate(() => { const row = [...document.querySelectorAll('.wlq-row')].find(x => /Rebirth notifications/.test(x.textContent)); if (!row) return 'no row'; [...row.querySelectorAll('button')].find(b => b.textContent == 'On').click(); return 'ok'; });
 await p.waitForTimeout(200); r = await p.evaluate(app + '.P.rbPopOff'); ok('Settings → Rebirth notifications On turns them back on', r === false, r);
 await p.evaluate(() => { const x = document.querySelector('.wlq-x'); x && x.click(); });
 await rebirth(); r = await p.evaluate(() => /REBIRTH #3/.test(document.body.innerText)); ok('…and the pop-up comes back', r, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
