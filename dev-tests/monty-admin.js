// Monty's Mountains admin row (26k): only for the admin; speeds up or skips a lesson.
const L = require('./lib.js'); const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => { const {b, p, errs, app} = await L.start({}); const w = ms => p.waitForTimeout(ms), ev = s => p.evaluate(s), d = 'WLMonty._dbg()';
  await ev(app + '.setState({admin:true})'); await ev(app + '.openLearn()'); await w(1500); await ev('document.querySelector(".wll-play").click()'); await w(2500);
  ok(await ev('document.querySelectorAll(".wlm-admin button").length') == 8, 'admin sees the admin row (8 buttons)');
  const click = t => ev('[...document.querySelectorAll(".wlm-admin button")].find(b => b.textContent == "' + t + '").click()');
  const pick = () => ev('(()=>{ const D = ' + d + '; const o = D.L.led.find(o=>o.mat && !D.S.got[o.i]); D.P.x = o.x + o.w/2; D.P.y = o.y; D.P.on = o; D.P.vy = 0; D.P.air = 100; D.pick(o); })()');
  await pick(); await w(300); ok(await ev(d + '.st') == 'lecture', 'normal: lesson showing'); await click('Skip this lesson'); await w(200); ok(await ev(d + '.st') == 'play', 'Skip this lesson ends it');
  await click('Instant'); await pick(); await w(250); ok(await ev(d + '.st') == 'play' && await ev(d + '.S.notes.length') == 2, 'Instant: lesson over at once, note still written');
  await click('+5 of everything'); ok(await ev(d + '.S.bag.granite') == 5, '+5 of everything'); await click('Open all mountains'); ok(await ev(d + '.S.top[3]') == 1, 'Open all mountains');
  const c = await ev('(()=>{ const r = document.querySelector("#wl-monty").getBoundingClientRect(), a = document.querySelector(".wlm-admin").getBoundingClientRect(); return a.bottom <= innerHeight + 1 && r.height > 300; })()'); ok(c, 'game and admin row both fit the window');
  // 26t: late sign-in: the account's climb is loaded, and this visit never overwrites it
  const k0 = await ev(app + '.profKey()'); await ev('localStorage.setItem("wl-monty-v1:" + ' + JSON.stringify(k0) + ' + ":cloud:u5", JSON.stringify({v:1, mt:1, best:{1:640}, top:{}, bag:{wood:9}, gear:{boots:1}, deck:{}, notes:[], got:{}, rest:0, t:5}))');
  await ev(app + '.setP({gdata:{}})'); await ev(app + '.cloudUid = "u5"'); await w(1200);   // a real sign-in swaps the profile, so the signed-out account copy is not there
  ok(await ev(d + '.S.bag.wood') == 9 && await ev(d + '.S.best[1]') == 640, 'the account signs in during play: its saved climb is loaded');
  ok(await ev('JSON.parse(localStorage.getItem("wl-monty-v1:" + ' + JSON.stringify(k0) + ')).bag.granite') == 5, 'the signed-out visit was kept under its own key');
  const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok(!e2.length, 'no page errors ' + e2.slice(0, 3).join(' | ')); await b.close(); })();
