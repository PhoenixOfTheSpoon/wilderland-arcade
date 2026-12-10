// 31l: when the sign-in runs out, the arcade says so (it used to switch to the older guest save silently, which looked like a rollback).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.cloudUid = "u1"; ' + app + '.setP({username:"Jonah"}); ' + app + '.signedOutCard("Jonah")'); await p.waitForTimeout(300);
 const t = await E('document.getElementById("wl-signedout") ? document.getElementById("wl-signedout").innerText : ""');
 ok('a big card says you were signed out, that the account save is safe, with Log in again', /You were signed out/.test(t) && /safe in your account/.test(t) && /Jonah/.test(t) && /Log in again/.test(t), t);
 await E('[...document.querySelectorAll("#wl-signedout button")].find(x => x.textContent == "Log in again").click()'); await p.waitForTimeout(300);
 ok('Log in again opens the sign-in panel', (await E(app + '.state.authOpen')) === true && !(await E('!!document.getElementById("wl-signedout")')));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
