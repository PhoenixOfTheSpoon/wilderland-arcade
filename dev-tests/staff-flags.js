// 29b: STAFF TASKS stage 4: accepted flags. A closer marks a staff member's flag correct; the flagger's bonus and the flag milestones use accepted flags only.
const L = require('./lib.js');
(async()=>{ const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 // ---- a Moderator reading reports ----
 let {b, p, errs, app} = await L.start({ctx:{viewport:{width:1200, height:900}}});
 let E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms); await W(6000);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ const off = () => () => {}; window.__acc = []; window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-mod':{r:'mo', n:'Moe'}, 'u-trial':{r:'th', n:'Tri'}}), staffLog:() => [], myUid:() => 'u-mod', setStaff:async () => {}, chatListen:cb => { cb([]); return () => {}; }, ownerUid:() => 'u-owner',
   staffX:{probe:async () => true, probe3:async () => true, mutes:off, flags:off, log:cb => { cb([]); return () => {}; }, chatCtl:() => ({}), top:async () => [], mute:async () => {}, unmute:async () => {}, note:async () => {}, myFlagOk:() => () => {},
     reports:cb => { cb([{id:'r1', by:'u-trial', byU:'Tri', u:'Zed', uid:'u-zed', t:'STAFF Trial Helper: Unkind · bad words', at:Date.now()}, {id:'r2', by:'u-pl', byU:'Pat', u:'Zed', uid:'u-zed', t:'he is mean', at:Date.now()}, {id:'r3', by:'u-mod', byU:'Moe', u:'Zed', uid:'u-zed', t:'STAFF Mod: Unkind', at:Date.now()}]); return () => {}; },
     acceptFlag:async (rid, by, name, rank, day) => { window.__acc.push([rid, by, name, rank, day]); }, closeReport:async () => {}}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false}); })()`);
 await E(app + '.openStaff("reports")'); await W(2500); await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "reports").click()'); await W(500);
 let r = await E('[...document.querySelectorAll(".wls-row")].filter(x => x.querySelector("[data-close]")).map(x => (x.innerText.match(/reported by (\\w+)/) || [])[1] + ":" + !!x.querySelector("[data-ok]"))');
 ok('Reports: "Correct flag" only on a staff member\'s flag, never on a player\'s report or my own flag', r.join() == 'Tri:true,Pat:false,Moe:false', r);
 await E('document.querySelector("[data-ok]").click()'); await W(400); r = await E('__acc[0]');
 const pd = n => String(n).padStart(2, '0'), d = new Date(), today = d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate());
 ok('marking it correct sends the report, the flagger, my rank and today', r && r[0] == 'r1' && r[1] == 'u-trial' && r[2] == 'Tri' && r[3] == 'mo' && r[4] == today, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close();
 // ---- the Trial Helper whose flag it was ----
 ({b, p, errs, app} = await L.start({ctx:{viewport:{width:390, height:800}}, save:{tickets:1000, earned:1e6, gdata:{staffT:{th:{read:1, mins:0, days:[], flags:0, paid:{read:1}, told:0, tabs:[], chat:[], boards:[]}}}}}));
 E = s => p.evaluate(s); W = ms => p.waitForTimeout(ms); await W(6000); const T = () => E(app + '.P.gdata.staffT');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-trial':{r:'th', n:'Tri'}}), staffLog:() => [], myUid:() => 'u-trial', setStaff:async () => {}, chatListen:cb => { cb([]); return () => {}; }, staffX:{probe:async () => { throw new Error('no'); }, myFlagOk:cb => { window.__fa = cb; return () => {}; }}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false}); })()`);
 await E(app + '.openStaff("tasks")'); await W(3500);
 r = await E('document.querySelector(".wls-card").innerText'); ok('before the rules answer: the flag milestones say coming soon', (r.match(/coming soon/g) || []).length == 2);
 const t0 = await E(app + '.P.truffles || 0'); await E('__fa({n:1, day:"x", dn:1})'); await W(600); r = await T();
 ok('one flag marked correct: counted for the rank and the milestones (old flags made no longer count)', r.th.fa == 1 && r._ms.fl == 1, {fa:r.th.fa, fl:r._ms.fl});
 ok('the Trial Helper bonus (1 flag marked correct) pays 8 Truffles (was 150)', r.th.paid.flags == 1 && (await E(app + '.P.truffles || 0')) - t0 == 8, (await E(app + '.P.truffles || 0')) - t0);
 await E('__fa({n:3, day:"x", dn:3})'); await W(400); r = await T(); ok('two more: the count goes to 3, nothing pays twice', r.th.fa == 3 && r._ms.fl == 3 && (await E(app + '.P.truffles || 0')) - t0 == 8, {fa:r.th.fa, fl:r._ms.fl});
 await E('__fa({n:3, day:"x", dn:3})'); await W(300); ok('the same count again adds nothing', (await T())._ms.fl == 3);
 r = await E('document.querySelector("[data-ms=\'fl10\']").innerText'); ok('the Sharp Eye milestone is open now: 3 of 10', /3 of 10/.test(r), r);
 r = await E('document.querySelector(".wls-card").innerText'); ok('the bonus task says "marks correct"', /flag that a senior or the owner marks correct/.test(r));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
