// BOUNCE UP: SKYWARD 26p: 19 Parachutes no longer squeeze hearts to 1; a red arrow points at the boss.
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{bounce:{life:19}}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), H = 'const d = window.Arcade.bounceSky.dbg(), S = d.S(), C = window.Arcade.bounceCore;';
 await E('localStorage.setItem("wl-sky-preview", "1")'); await E(app + '.open("bounce")'); await W(900); await p.keyboard.press('2'); await W(1500); await p.keyboard.press('1'); await W(300); await p.keyboard.press('Enter'); await W(400);
 let r = await E('(()=>{ ' + H + ' return {life:window.Arcade.U("life"), old:C.maxHearts(S, 19), now:d.maxHp ? d.maxHp() : null, h:S.st.h}; })()'); ok('19 Parachutes bought: only 5 count, and hearts are no longer 1', r.life == 5 && r.old == 1 && r.now >= 3, r);
 r = await E('(()=>{ ' + H + ' const a = d.maxHp(); S.st.h += 4; return {a, b:d.maxHp()}; })()'); ok('4 HEART points = 4 more hearts', r.b == r.a + 4, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
