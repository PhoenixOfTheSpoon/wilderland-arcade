// 24t: SUPER PRESTIGE (super-prestige.js)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const P = app + '.P', W = 'window.WLP';
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({rbPopOff:true, autoRb:false, rebirths:50, tickets:5000, cur:{}})`); await p.waitForTimeout(1800);
 let r = await p.evaluate(`({can:${W}.sp.can(${P}), pill:!!document.getElementById('wl-sp-pill'), need:${W}.fmtLog(${W}.needLog(${P})), gm:${W}.globalMult(${P}), unit:${W}.sp.unit(${P})})`);
 ok('Rebirth 50 (cost in tickets): no Super Prestige, nothing changed', !r.can && !r.pill && r.unit == 'tickets', r);
 const need0 = await p.evaluate(`[0, 50, 97, 98, 300, 1000].map(n => ${W}.needLog({rebirths:n}))`);
 ok('costs without Super Prestige are the old ones (7, 157, 298, 300, 300.465, 306.975)', Math.abs(need0[0] - 7) < 1e-6 && Math.abs(need0[2] - 298) < 1e-6 && need0[3] == 300 && Math.abs(need0[4] - 300.465) < 1e-3 && Math.abs(need0[5] - 306.975) < 1e-3, need0);
 // Jonah's situation: the Rebirth costs Power Coins, he holds tickets
 await p.evaluate(app + `.setP({rebirths:74400, tickets:3.42e294, cur:{}, stars:1e200, mult:{global:40}})`); await p.waitForTimeout(1800);
 const pre = await p.evaluate(`({can:${W}.sp.can(${P}), pill:!!document.getElementById('wl-sp-pill'), need:${W}.fmtLog(${W}.needLog(${P})), wl:${W}.wealthLog(${P}), gml:${W}.globalMultLog(${P}), stars:${P}.stars, rb:${P}.rebirths, prizes:JSON.stringify(${P}.prizes), upg:JSON.stringify(${P}.upg), mult:JSON.stringify(${P}.mult)})`);
 ok('Rebirth 74,400 costs Power Coins → the SUPER PRESTIGE button shows', pre.can && pre.pill && /Power Coins/.test(pre.need) && pre.gml > 100, pre);
 await p.evaluate(app + `.open('snake')`); await p.waitForTimeout(1900); r = await p.evaluate(`!!document.getElementById('wl-sp-pill')`); ok('the button hides while a game is open', !r, r);
 await p.evaluate(app + `.closeAll()`); await p.waitForTimeout(1900);
 await p.evaluate(() => document.getElementById('wl-sp-pill').click()); await p.waitForTimeout(200); r = await p.evaluate(() => document.body.innerText); ok('the card explains it and names the currency', /Every game pays Power Coins/.test(r) && /cannot be undone/.test(r), 0);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await p.evaluate(() => /Every game pays Power Coins/.test(document.body.innerText)); ok('Escape does not close the card', r, r);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == 'Not now').click()); await p.waitForTimeout(200);
 r = await p.evaluate(`({sp:${P}.sp || null, t:${P}.tickets})`); ok('Not now: nothing happens', !r.sp && r.t > 0, r);
 await p.evaluate(() => document.getElementById('wl-sp-pill').click()); await p.waitForTimeout(200);
 const snap = `({wl:${W}.wealthLog(${P}), stars:${P}.stars, rb:${P}.rebirths, prizes:JSON.stringify(${P}.prizes), upg:JSON.stringify(${P}.upg), mult:JSON.stringify(${P}.mult), saves:JSON.stringify(${P}.saves), idle:JSON.stringify({...${P}.idle, last:0})})`;
 const two = await p.evaluate(`(() => { const a = ${snap}; [...document.querySelectorAll('button')].find(x => x.textContent == 'Super Prestige').click(); return [a, ${snap}]; })()`); await p.waitForTimeout(1900);
 r = await p.evaluate(`({sp:${P}.sp, t:${P}.tickets, wl:${W}.wealthLog(${P}), need:${W}.fmtLog(${W}.needLog(${P})), needLg:${W}.needLog(${P}), gm:${W}.globalMult(${P}), unit:${W}.sp.unit(${P}), stars:${P}.stars, rb:${P}.rebirths, prizes:JSON.stringify(${P}.prizes), upg:JSON.stringify(${P}.upg), mult:JSON.stringify(${P}.mult), pill:!!document.getElementById('wl-sp-pill'), top:document.body.innerText.split(String.fromCharCode(10)).find(l => l.includes('Power Coins')) || ''})`);
 ok('after: you earn Power Coins (step 3), the wallet is worth exactly what it was', r.sp && r.sp.k == 3 && r.sp.r == 74400 && Math.abs(two[1].wl - two[0].wl) < 1e-6 && r.unit == 'Power Coins', {sp:r.sp, wl:r.wl});
 ok('nothing else was touched (stars, Rebirths, prizes, Workshop, multiplier upgrades, saved games, Deep Mines)', ['stars','rb','prizes','upg','mult','saves','idle'].every(k => two[0][k] === two[1][k]), 0);
 ok('Rebirth cost starts again: 10M Power Coins; the button is gone; the top bar says Power Coins', /^10(\.0+)?M Power Coins$/.test(r.need) && Math.abs(r.needLg - 907) < 1e-6 && !r.pill && /Power Coins/.test(r.top), {need:r.need, top:r.top.slice(0, 120)});
 const shopGm = await p.evaluate(`${W}.breakdown(${P})[0][1]`); ok('the multiplier counts from ×1 again: only the Ticket Multiplier upgrade is left', Math.abs(r.gm - shopGm) / shopGm < 1e-6 && r.gm < 1e6, {gm:r.gm, shopGm});
 // payouts land in the new currency
 await p.evaluate(app + `.finish('snake', 40)`); await p.waitForTimeout(400);
 r = await p.evaluate(`({t:${P}.tickets, wl:${W}.wealthLog(${P}), pay:${app}.state.payout})`); ok('a game pays Power Coins: a small number in the wallet, worth 1e900 each', r.t > 0 && r.t < 1e12 && r.wl > 900 && r.wl < 912 && /Power Coins/.test(String(r.pay)), r);
 const t1 = r.t; await p.evaluate(app + `.grantTix('idle', 1000, 0, 'DEEP MINES')`); r = await p.evaluate(`${P}.tickets`); ok('Deep Mines-style payouts too', r > t1 && r < 1e12, r);
 // more stars → the multiplier grows from the baseline
 r = await p.evaluate(`(() => { const P = ${P}; return ${W}.globalMultLog({...P, stars:P.stars*1e10}) - ${W}.globalMultLog(P); })()`); ok('new permanent bonuses count on top (stars ×1e10 → ×1e6)', Math.abs(r - 6) < .01, r);
 // Rebirth in the new currency
 await p.evaluate(app + `.setP({tickets:2e7, ptree:{}})`); r = await p.evaluate(`${W}.canRebirth(${P})`);
 await p.evaluate(app + '.checkRebirth(true)'); await p.waitForTimeout(600);
 const a = await p.evaluate(`({rb:${P}.rebirths, need:${W}.fmtLog(${W}.needLog(${P})), sp:${P}.sp, scale:${W}.rebirthNeed(${P})})`); ok('20M Power Coins pays the Rebirth; the next one costs 10B Power Coins; Super Prestige is kept', r && a.rb == 74401 && /^10(\.0+)?B Power Coins$/.test(a.need) && a.sp && a.sp.k == 3 && a.scale == 1e10, a);
 // banking: 1e300 of the currency goes up one more step
 await p.evaluate(app + `.setP({autoRb:false, rebirths:74400 + 60, tickets:5e305, cur:{}})`); r = await p.evaluate(`({t:${P}.tickets, wl:${W}.wealthLog(${P}), txt:${W}.fmtLog(${W}.wealthLog(${P}))})`);
 ok('5e305 Power Coins become 500K Gravedigger Sigils', r.t < 1e300 && Math.abs(r.wl - 1205.699) < .01 && /K Gravedigger Sigils/.test(r.txt), r);
 // 98 Rebirths later the cost reaches the next currency → the button returns
 await p.evaluate(app + `.setP({rebirths:74400 + 98, tickets:0, cur:{}})`); await p.waitForTimeout(1800);
 r = await p.evaluate(`({can:${W}.sp.can(${P}), need:${W}.fmtLog(${W}.needLog(${P})), pill:!!document.getElementById('wl-sp-pill'), n97:${W}.needLogAt(${P}, 74497), n99:${W}.needLogAt(${P}, 74499)})`);
 ok('98 Rebirths after it: the cost is 1 Gravedigger Sigil, the button is back, costs keep rising', r.can && r.pill && /Gravedigger Sigils/.test(r.need) && r.n97 < 1200 && r.n99 > 1200, r);
 await p.evaluate(() => document.getElementById('wl-sp-pill').click()); await p.waitForTimeout(200); await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == 'Super Prestige').click()); await p.waitForTimeout(500);
 r = await p.evaluate(`({sp:${P}.sp, need:${W}.fmtLog(${W}.needLog(${P}))})`); ok('second Super Prestige: step 4, count 2', r.sp.k == 4 && r.sp.n == 2 && /10(\.0+)?M Gravedigger Sigils/.test(r.need), r);
 // survives a reload
 await p.evaluate(app + `.persist(true)`); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(5000);
 r = await p.evaluate(`({sp:${P}.sp || null, unit:${W}.sp.unit(${P})})`); ok('it survives a reload', r.sp && r.sp.k == 4 && r.unit == 'Gravedigger Sigils', r);
 const bad = errs.filter(e => !/ERR_FAILED/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
