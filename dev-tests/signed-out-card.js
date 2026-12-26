// 31l: when the sign-in runs out, the arcade says so (it used to switch to the older guest save silently, which looked like a rollback).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.cloudUid = "u1"; ' + app + '.setP({username:"Jonah"}); ' + app + '.signedOutCard("Jonah")'); await p.waitForTimeout(300);
 const t = await E('document.getElementById("wl-signedout") ? document.getElementById("wl-signedout").innerText : ""');
 ok('a big card says you were signed out, that the account save is safe, with Log in again', /You were signed out/.test(t) && /safe in your account/.test(t) && /Jonah/.test(t) && /Log in again/.test(t), t);
 await E('[...document.querySelectorAll("#wl-signedout button")].find(x => x.textContent == "Log in again").click()'); await p.waitForTimeout(300);
 ok('Log in again opens the sign-in panel', (await E(app + '.state.authOpen')) === true && !(await E('!!document.getElementById("wl-signedout")')));
 // 45t: the page opened already signed out
 const run = (last, copy) => E(`(() => { const a = ${app}; document.getElementById('wl-signedout')?.remove(); a.cloudUid = null; a._lostSaid = 0; localStorage.removeItem('wl-last-acct'); Object.keys(localStorage).filter(k => k.startsWith('wl-arcade-v1:cloud:')).forEach(k => localStorage.removeItem(k));
   ${last ? "localStorage.setItem('wl-last-acct', " + JSON.stringify(last) + ");" : ''} ${copy ? "localStorage.setItem('wl-arcade-v1:cloud:u9', '{}');" : ''} a.lostSignIn(); const d = document.getElementById('wl-signedout'); return d ? d.innerText : ''; })()`);
 ok('opened signed out: the card names the account', /signed out/.test(await run('{"n":"Phoenix"}')) && /Phoenix/.test(await run('{"n":"Phoenix"}')));
 ok('a device from before 45t with an account copy gets the card too', /signed out/.test(await run('', 1)));
 ok('no card after logging out yourself', (await run('{"out":1}', 1)) === '');
 ok('no card for a real guest', (await run('')) === '');
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
