// 31g (Jonah 14:02): ideas can be sent from The Door; applying moves on at once; five more multiplier upgrades; Cog Hollow saves every 10 s.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1100,height:850}}, save:{econV:5, achV:2, founderChk:1, tickets:1e9, earned:1e10}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 await W(3000); await E('localStorage.setItem("wl-wn", WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 // multipliers
 let r = await E('(()=>{ const P0 = {...' + P + ', mult:{}}, g0 = WLP.globalMult(P0), P1 = {...P0, mult:{turbo:10}}, P2 = {...P0, mult:{trophy:5}, ach:new Array(100).fill("a")}; return {keys:WLP.MSHOP.map(m => m.k), turbo:WLP.globalMult(P1)/g0, trophy:WLP.globalMult(P2)/WLP.globalMult({...P2, mult:{}})}; })()');
 ok('five more multiplier upgrades in the shop list', ['turbo', 'weekend', 'nightx', 'trophy', 'hoard'].every(k => r.keys.includes(k)), r.keys);
 ok('Turbo Lv 10 = ×1.08^10; Trophy Hunter Lv 5 with 100 achievements = +10%', Math.abs(r.turbo - Math.pow(1.08, 10)) < 1e-6 && Math.abs(r.trophy - 1.1) < 1e-6, r);
 // door ideas
 await E('(()=>{ window.__sug = []; window.WLCloud = Object.assign(window.WLCloud || {}, {suggest:async row => { __sug.push(row); }}); WLDoor._dbg.st.gate = {on:true}; WLDoor._dbg.setAuth("", undefined, undefined); })()'); await W(1300);
 ok('the door has an idea button', await E('!!document.querySelector("[data-door-sug-open]")'));
 await E('document.querySelector("[data-door-sug-open]").click()'); await W(200); await E('(()=>{ const t = document.querySelector("[data-door-sug-text]"); t.value = "More fishing spots please"; })()'); await E('document.querySelector("[data-door-sug-send]").click()'); await W(500);
 r = await E('({sug:__sug, txt:document.querySelector("[data-door-sug]").innerText})'); ok('an idea is sent from the door (as a guest) and thanked', r.sug.length == 1 && r.sug[0].t == 'More fishing spots please' && r.sug[0].u == 'guest' && /Thanks/.test(r.txt), r);
 await E('WLDoor._dbg.st.gate = {on:false}; WLDoor._dbg.setAuth("", undefined, undefined)'); await W(800);
 // Cog Hollow saves to the device every 10 s
 await E('(()=>{ window.__pers = 0; const a = ' + app + ', o = a.persist.bind(a); a.persist = n => { if (n) __pers++; return o(n); }; })()'); await E(app + '.openCog()'); await W(23000);
 r = await E('__pers'); ok('Cog Hollow writes the save at least every 10 seconds while open (2+ in 23 s)', r >= 2, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
