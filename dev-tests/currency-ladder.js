// 24r: the currency ladder step 1 (Tickets → Night Stars), Overflow, Auto Cash Out
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({rbPopOff:true, autoRb:false, rebirths:300, road:{v:1, got:Object.fromEntries(window.WLR.miles(300).map(n => [n, 1]))}})`);
 let r = await p.evaluate(app + `.setP({tickets:5e305}); ({t:${app}.P.tickets, ns:Math.round(Math.pow(10, window.WLP.highLog(${app}.P) - 300)), wl:window.WLP.wealthLog(${app}.P)})`);
 ok('5e305 tickets become 500K Night Stars + the rest in tickets; the top bar shows Night Stars', r.ns == 5e5 && r.t < 1e300 && Math.abs(r.wl - 305.699) < .01, r);
 await p.waitForTimeout(300); r = await p.evaluate(() => (document.body.innerText.match(/Night Stars/g) || []).length); ok('…and the top bar mentions them', r > 0, r);
 r = await p.evaluate(() => { const W = window.WLP; return {n300:W.fmtLog(W.needLog({rebirths:300})), n1000:W.fmtLog(W.needLog({rebirths:1000})), big:W.fmtLog(300*3 + 2), inf:W.curName(9), can:W.canRebirth({rebirths:300, tickets:0, cur:{ns:3}}), cant:W.canRebirth({rebirths:3350, tickets:1e299, cur:{ns:1.8e8}})}; });
 ok('costs read in the ladder: Rebirth 300 ≈ 2.9 Night Stars, 1000 ≈ 9.4M Night Stars; names go on to Power Coins … Infinity Tokens +2', /Night Stars/.test(r.n300) && /M Night Stars/.test(r.n1000) && /Power Coins/.test(r.big) && r.inf == 'Infinity Tokens +2' && r.can && !r.cant, r);
 // Jonah's loop: maxed tickets at a late Rebirth no longer rebirth at all
 await p.evaluate(app + `.setP({rebirths:3350, autoRb:true, tickets:0, cur:{ns:0}})`); const rb0 = await p.evaluate(app + '.P.rebirths');
 await p.evaluate(`(async () => { ${app}._autoRbAt = 0; for (let i = 0; i < 20; i++) { ${app}.setP({tickets:Number.MAX_VALUE}); await new Promise(r => setTimeout(r, 60)); } })()`); await p.waitForTimeout(600);
 r = await p.evaluate(`({rb:${app}.P.rebirths, hl:window.WLP.highLog(${app}.P)})`); ok('maxed-out tickets at Rebirth 3350 turn into Night Stars and do NOT auto Rebirth (it costs ~6e28 Night Stars)', r.rb == rb0 && r.hl > 309, r);
 // Overflow
 await p.evaluate(app + `.setP({autoRb:false, rebirths:300, tickets:0, cur:{ns:1000}, ptree:{over1:true}})`); const k = await p.evaluate(`window.WLP.overflowN(${app}.P)`); const st0 = await p.evaluate(app + '.P.stars');
 await p.evaluate(app + '.checkRebirth(true)'); await p.waitForTimeout(500);
 r = await p.evaluate(`({rb:${app}.P.rebirths, hl:String(window.WLP.highLog(${app}.P)), stars:${app}.P.stars})`); ok('Overflow: 1,000 Night Stars at Rebirth 300 = ' + k + ' Rebirths at once, Night Stars spent', k > 50 && r.rb == 300 + k && r.hl == '-Infinity' && r.stars > st0, {k, ...r});
 await p.evaluate(app + `.setP({rebirths:300, tickets:0, cur:{ns:1000}, ptree:{}})`); await p.evaluate(app + '.checkRebirth(true)'); await p.waitForTimeout(500);
 r = await p.evaluate(app + '.P.rebirths'); ok('without Overflow: one Rebirth', r == 301, r);
 r = await p.evaluate(() => window.WLE.PT.filter(x => x.b == 'auto').map(x => x.n)); ok('the Prestige Tree has Automation: Auto Cash Out, Overflow', r.join() == 'Auto Cash Out,Overflow', r);
 // Auto Cash Out (Deep Mines)
 await p.evaluate(app + `.setP({rebirths:0, tickets:0, cur:{ns:0}, ptree:{auto1:true}, autoCash:{idle:true}, idle:{v:1, ore:5000, life:9000, grid:[3,0,0,0,0,0,0,0,0,0,0,0], hires:1, up:{}, last:Date.now(), tix:{d:'',n:0}, gems:0, geodes:0, best:3}})`);
 await p.evaluate(app + `.open('idle')`); await p.waitForTimeout(3500); await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(500);
 r = await p.evaluate(`({ore:${app}.P.idle.ore, t:${app}.P.tickets})`); ok('Auto Cash Out: Deep Mines sells the ore by itself', r.ore < 5000 && r.t > 0, r);
 await p.evaluate(app + `.setP({ptree:{}, tickets:0, idle:{...${app}.P.idle, ore:5000}})`); await p.evaluate(app + `.open('idle')`); await p.waitForTimeout(2500); await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(500);
 r = await p.evaluate(`({t:${app}.P.tickets})`); ok('…and not without the Prestige Tree upgrade', r.t == 0, r);
 await p.evaluate(app + `.setP({ptree:{auto1:true}})`); await p.evaluate(app + '.openSettings()'); await p.waitForTimeout(300); await p.evaluate(() => [...document.querySelectorAll('.wlq-row')].find(x => /Auto-buy/.test(x.textContent)).querySelector('button').click()); await p.waitForTimeout(300);
 r = await p.evaluate(() => { const row = [...document.querySelectorAll('.wlq-card .wlq-row')].find(x => /Auto cash out/.test(x.textContent)); return row ? row.textContent : null; }); ok('Settings → Auto-buy has the Auto cash out switch', r && /On/.test(r) && /Off/.test(r), r);
 // step 2: payouts bigger than any number go straight up the ladder
 r = await p.evaluate(() => { const W = window.WLP; return [300*8 + 1, 300*9 + 2, 300*(1e6 + 7) + 1].map(x => W.fmtLog(x)); });
 ok('ladder names: Infinity Tokens +1, +2 … and ++ after +999,999', /Infinity Tokens \+1$/.test(r[0]) && /Infinity Tokens \+2$/.test(r[1]) && /Infinity Tokens \+\+1$/.test(r[2]), r);
 await p.evaluate(app + `.closeAll(); ` + app + `.setP({autoRb:false, rebirths:3350, tickets:1000, cur:{}, stars:1e300, mult:{global:5000}, ptree:{}})`);
 r = await p.evaluate(`({gm:window.WLP.globalMult(${app}.P), lg:window.WLP.globalMultLog(${app}.P)})`); ok('huge multipliers: the plain number overflows but the power of ten still adds up', !isFinite(r.gm) && r.lg > 440, r);
 await p.evaluate(app + `.finish('snake', 40)`); await p.waitForTimeout(300);
 r = await p.evaluate(`({t:${app}.P.tickets, hl:window.WLP.highLog(${app}.P), top:document.body.innerText.match(/(Yellow Corks|Power Coins|Night Stars)/), pay:${app}.state.payout})`);
 ok("a game payout past the number limit lands as a higher currency (tickets never stuck at 1.80e308)", r.hl > 440 && r.t < 1e300 && !!r.top && /Night Stars|Yellow Corks/.test(r.pay) && !/∞/.test(r.pay), r);
 const before = await p.evaluate(`window.WLP.highLog(${app}.P)`); await p.evaluate(app + `.grantTix('idle', 1e9, 0, 'DEEP MINES')`); r = await p.evaluate(`window.WLP.highLog(${app}.P)`);
 ok('Deep Mines-style payouts too', r > before, {before, r});
 await p.evaluate(app + `.setP({autoRb:true}); ` + app + `._autoRbAt = 0; ` + app + `.checkRebirth()`); await p.waitForTimeout(400);
 r = await p.evaluate(app + '.P.rebirths'); ok('with that wealth, Rebirth 3350 (≈6e28 Night Stars) goes ahead: no roadblock', r == 3351, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
