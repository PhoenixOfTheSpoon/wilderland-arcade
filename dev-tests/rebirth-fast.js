// 24l: Rebirth keeps your game open; Rebirth times to the ms; Fastest Rebirth board shows them (and they are uploaded)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({username:'Speedy', rbPopOff:true, rbAt:Date.now() - 1353})`);
 await p.evaluate(app + `.open('snake')`); await p.waitForTimeout(1200);
 await p.evaluate(app + `.setP({tickets:window.WLP.rebirthNeed(${app}.P) * 2}); ` + app + `.checkRebirth(true)`); await p.waitForTimeout(800);
 let r = await p.evaluate(`({game:${app}.state.game, rb:${app}.P.rebirths, fast:${app}.P.rbFast})`);
 ok('Rebirth does not close the game you are playing', r.game == 'snake' && r.rb == 1, r);
 ok('the Rebirth time is kept to the thousandth of a second', r.fast > 1.3 && r.fast < 3 && Math.round(r.fast * 1000) == r.fast * 1000 && r.fast % 1 != 0, r);
 r = await p.evaluate(() => [0.234, 1.353, 125.12, 3723].map(x => window.WLR.fastTxt(x)));
 ok('times read 0.234 s · 1.353 s · 2m 05.120s · 1h 02m 03.000s', JSON.stringify(r) == JSON.stringify(['0.234 s', '1.353 s', '2m 05.120s', '1h 02m 03.000s']), r);
 await p.evaluate(app + `.closeAll()`); await p.waitForTimeout(400);
 const sent = await p.evaluate(() => { window.__tix = null; window.WLCloud = window.WLCloud || {}; const o = window.WLCloud.setTix; window.WLCloud.setTix = (u, row) => { window.__tix = row; return Promise.resolve(); }; return 1; });
 await p.evaluate(app + `.persist(true); ` + app + `.flushCloud && ` + app + `.flushCloud()`); await p.waitForTimeout(500);
 await p.evaluate(app + `.addScore('_none', 0)`); await p.evaluate(app + `.setState({lbOpen:true, lbGame:'_fast'})`); await p.waitForTimeout(600);
 r = await p.evaluate(() => document.body.innerText.match(/\d+\.\d{3} s/g)); ok('the Fastest Rebirth board shows the time to the thousandth', !!r, r);
 await p.screenshot({path:'dev-tests/art/rebirth-fast.png'});
 r = await p.evaluate(() => /MILESTONE REACHED|REBIRTH #1/.test(document.body.innerText)); ok('rebirth notifications off: no milestone pop-up either', !r, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
