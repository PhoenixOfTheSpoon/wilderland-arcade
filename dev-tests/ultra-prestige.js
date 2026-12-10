// 29h: ULTRA and MEGA PRESTIGE (ultra.js). Ultra = 10 Prestige, Mega = 10 Ultra; +10 / +100 Diamond Stars; +1 Diamond Star per 7-day Rebirth streak and per fastest Rebirth; nothing reset.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 await E(app + '.setState({admin:false}); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.setP({rebirths:250, diaBonus:0, diaSpent:0})'); let r = await E('({pr:WLE.prestige(' + P + '), u:WLU.ultra(' + P + '), m:WLU.mega(' + P + '), us:WLU.ultraFree(' + P + '), dia:WLE.diamonds(' + P + ')})');
 ok('250 Rebirths: Prestige 25, Ultra 2, Mega 0, 2 Ultra Stars, 25 + 20 Diamond Stars', r.pr == 25 && r.u == 2 && r.m == 0 && r.us == 2 && r.dia == 45, r);
 await E(app + '.setP({rebirths:1000})'); r = await E('({u:WLU.ultra(' + P + '), m:WLU.mega(' + P + '), ms:WLU.megaFree(' + P + '), dia:WLE.diamonds(' + P + ')})');
 ok('1,000 Rebirths: Ultra 10, Mega 1, 1 Mega Star, 100 + 100 + 100 Diamond Stars', r.u == 10 && r.m == 1 && r.ms == 1 && r.dia == 300, r);
 // the Prestige tab card
 await E(app + '.setP({rebirths:257}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900);
 r = await E('(()=>{ const c = document.querySelector(".wlu-card"); return c ? {t:c.innerText, imgs:c.querySelectorAll("img").length} : null; })()');
 ok('the Prestige tab shows the Ultra / Mega card with drawn icons', !!r && /Ultra Prestige 2 · 2 Ultra Stars to spend/.test(r.t) && /Mega Prestige 0/.test(r.t) && /5 more Prestige to the next/.test(r.t) && r.imgs >= 3, r);
 await p.screenshot({path:'/tmp/ultra-card.png'}); await E(app + '.closeAll && ' + app + '.closeAll()'); await W(300);
 // a real Rebirth: 7th day of the streak + fastest ever + Ultra 1 (rebirths 5 + 94 bonus = 99 → 100)
 const yk = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
 await E(app + '.setP({rebirths:5, rbBonus:94, diaExtra:0, rbStr:{d:"' + yk + '", n:6, best:6}, rbFast:999, rbAt:Date.now() - 1500, rbPopOff:false, autoRb:false})'); await E(app + '.setP({tickets:WLP.rebirthNeed(' + P + ') * 2})');
 const toasts = []; await p.exposeFunction('__t', s => toasts.push(s)); await E('(()=>{ const a = ' + app + ', o = a.toast.bind(a); a.toast = (s, f) => { window.__t(String(s)); return o(s, f); }; })()');
 await E(app + '.checkRebirth(true)'); await W(6500);
 r = await E('({rb:' + P + '.rebirths, str:' + P + '.rbStr.n, ex:' + P + '.diaExtra, u:WLU.ultra(' + P + ')})');
 ok('a Rebirth on day 7 of the streak that beats the fastest time gives +2 Diamond Stars', r.rb == 6 && r.str == 7 && r.ex == 2, r);
 ok('and reaches Ultra Prestige 1', r.u == 1, r);
 ok('the toasts say so', toasts.some(t => /ULTRA PRESTIGE 1 · \+1 ULTRA STAR · \+10 DIAMOND STARS/.test(t)) && toasts.some(t => /7-DAY REBIRTH STREAK/.test(t)) && toasts.some(t => /FASTEST REBIRTH EVER/.test(t)), toasts);
 ok('the bonus Rebirths did not change the Rebirth cost', await E('WLP.needLog(' + P + ') == WLP.needLog({...' + P + ', rbBonus:0})'));
 // a second Rebirth the same day: no second streak star; slower: no record
 await E(app + '.setP({rbAt:Date.now() - 60000, tickets:WLP.rebirthNeed(' + P + ') * 2})'); await E(app + '.checkRebirth(true)'); await W(1500);
 ok('another Rebirth the same day (slower) gives nothing extra', await E(P + '.diaExtra') == 2, await E(P + '.diaExtra'));

 await W(1200); await p.reload(); await W(5000);
 r = await E('({ex:' + P + '.diaExtra, u:WLU.ultra(' + P + '), dia:WLE.diamonds(' + P + ')})');
 ok('after a reload the extra Diamond Stars and Ultra Prestige are still there', r.ex == 2 && r.u == 1 && r.dia == 10 + 10 + 2, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
