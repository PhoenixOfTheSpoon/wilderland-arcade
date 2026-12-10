// 28y: STAFF TASKS stage 1: the new Tasks screen, daily and weekly tasks, every one counted by the code, old progress kept.
const L = require('./lib.js');
(async()=>{ const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const old = {th:{read:1, mins:4, days:['2026-12-01'], flags:0, paid:{read:1, tabs:1, mins:1}, told:0, quiz:0, tabs:['chat', 'me', 'tasks'], chat:[], boards:[], daily:''}};
 const {b, p, errs, app} = await L.start({ctx:{viewport:{width:390, height:800}, hasTouch:true}, save:{tickets:1000, earned:1e6, gdata:{staffT:old}, played:{snake:3, pong:1}}});
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ window.__rows = []; window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-trial':{r:'th', n:'Tri'}}), staffLog:() => [], myUid:() => 'u-trial', setStaff:async () => {}, chatListen:cb => { window.__chatCb = cb; cb(window.__rows); return () => {}; }, staffX:{probe:async () => { throw new Error('no'); }}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false}); })()`);
 const tix = () => E('' + app + '.P.truffles || 0')   /* 30m: staff pay is Truffles now */, T = () => E(app + '.P.gdata.staffT');
 const t0 = await tix(); await E(app + '.openStaff("tasks")'); await W(2500);
 let r = await E('({stt:!!WLStaff.STT, svg:document.querySelectorAll(".wls-card svg").length, lad:document.querySelectorAll(".stt-lad span").length || document.querySelectorAll("[data-lad]").length, text:document.querySelector(".wls-card").innerText})');
 ok('the new screen: rank badge and ring, all 16 ladder ranks (30r: + 5 admin ranks; Event Helper sits outside), Today, This week, Rank tasks, rule cards', r.stt && r.svg >= 2 && r.lad == 16 && /TODAY/.test(r.text) && /THIS WEEK · new tasks in/.test(r.text) && /RANK TASKS · TRIAL HELPER/.test(r.text) && /RULE CARDS/.test(r.text), {svg:r.svg, lad:r.lad});
 ok('the ladder says what the next rank unlocks', /Next: Jr\. Helper/.test(r.text), r.text.match(/Next:[^\n]*/));
 let dw = (await T())._dw; ok('3 daily and 3 weekly tasks, and today\'s check-in is counted', dw && dw.d.ids.length == 3 && dw.w.ids.length == 3 && dw.w.set.days.length == 1 && dw.cis.length >= 1, dw && {d:dw.d.ids, w:dw.w.ids});
 r = await E('(()=>{ const S = WLStaff.STT, bad = []; for (let k = 0; k < 400; k++) { for (const [pool, n] of [[S.DAY, "d"], [S.WEEK, "w"]]) { const ids = S._dbg.pick3(pool, "u" + k + "|" + n + k), f = ids.map(i => pool.find(t => t.k == i).fam).filter(Boolean); if (ids.length != 3 || new Set(ids).size != 3 || new Set(f).size != f.length) bad.push(ids); } } return {bad:bad.length, d:S.DAY.length, w:S.WEEK.length, srcs:[...new Set(S.DAY.concat(S.WEEK).map(t => t.src))]}; })()');
 ok('pools of 21 daily and 16 weekly; every pick is 3 different tasks, never two of one kind', r.bad == 0 && r.d >= 20 && r.w >= 15, r);
 ok('no task counts mutes, removals, closed reports or flags', !r.srcs.some(s => /mute(?!d)|remove|close|flag|report/.test(s)), r.srcs);
 ok('old progress kept: the promise and the tour stay paid, nothing paid twice', (await E('document.querySelector(".wls-card").innerText')).includes('Done · 5 Truffles') && (await T()).th.paid.read == 1 && (await T()).th.paid.tabs == 1);
 // force a known set so every counter can be checked
 await E(`(()=>{ const a = ${app}, o = JSON.parse(JSON.stringify(a.P.gdata.staffT)); o._dw.d.ids = ['mins15', 'read10', 'v_prize']; o._dw.w.ids = ['qweek', 'help', 'welcome3']; const gd = {...a.P.gdata, staffT:o}; a.setP({gdata:gd}); WLStaff._render(); })()`); await W(300);
 let a0 = await tix(); await E('WLStaff._bump("mins", 14)'); await W(100); ok('14 minutes: not yet', !(await T())._dw.d.paid.mins15 && (await tix()) == a0);
 await E('WLStaff._bump("mins", 1)'); await W(200); ok('15 minutes on duty: paid 2 Truffles (was 40 tickets) once', (await T())._dw.d.paid.mins15 == 1 && (await tix()) == a0 + 2, (await tix()) - a0);
 await E('WLStaff._bump("mins", 5)'); await W(100); ok('... and never paid twice', (await tix()) == a0 + 2);
 // reading chat
 a0 = await tix(); await E('window.__rows = Array.from({length:12}, (x, i) => ({id:"m" + i, uid:"u" + (i % 3), u:"P" + i, t:"hi " + i, at:Date.now() - (12 - i)*1000})); __chatCb(window.__rows)');
 await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "chat").click()'); await W(300);
 ok('read 10 chat messages in the Chat tab: paid 2 Truffles (was 30)', (await T())._dw.d.paid.read10 == 1 && (await tix()) == a0 + 2, (await T())._dw.d.c);
 // welcomes: a new player's first message, then mine within 5 minutes
 const now = Date.now(); await E(`window.__rows = Array.from({length:8}, (x, i) => ({id:"w" + i, uid:"old" + (i % 2), u:"Old", t:"x", at:${now} - 600e3 + i*1000})).concat([{id:"n1", uid:"u-new1", u:"New", t:"hello all", at:${now} - 120e3}, {id:"me1", uid:"u-trial", u:"Tri", t:"welcome!", at:${now} - 60e3}]); __chatCb(window.__rows)`); await W(200);
 r = (await T())._dw.w.set.welcome || []; ok('welcoming a new player within 5 minutes counts them once', r.length == 1 && r[0] == 'u-new1', r);
 await E(`window.__rows = Array.from({length:8}, (x, i) => ({id:"w" + i, uid:"old" + (i % 2), u:"Old", t:"x", at:${now} - 900e3 + i*1000})).concat([{id:"n2", uid:"u-new2", u:"New", t:"hey", at:${now} - 800e3}, {id:"me2", uid:"u-trial", u:"Tri", t:"hi", at:${now} - 60e3}]); __chatCb(window.__rows)`); await W(200);
 ok('saying something 12 minutes later is not a welcome', ((await T())._dw.w.set.welcome || []).length == 1);
 // quizzes
 await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "tasks").click()'); await W(300);
 r = await E('[...document.querySelectorAll("[data-stq^=\'qweek-\']")].map(b => b.dataset.stq)'); const qs = [...new Set(r.map(x => x.split('-')[1]))]; ok('this week\'s scenario quiz: 3 questions', qs.length == 3, qs);
 a0 = await tix(); await E('document.querySelector("[data-stq=\'qweek-' + qs[0] + '-1\']").click()'); await W(150);
 r = await E('document.querySelector("#stt-quiz").innerText'); ok('a wrong answer shows why, and costs nothing', /Not that one\./.test(r) && (await tix()) == a0);
 for (const q of qs) { await E('document.querySelector("[data-stq=\'qweek-' + q + '-0\']").click()'); await W(80); } await E('document.querySelector("[data-stqgo=\'qweek\']").click()'); await W(250);
 ok('all three right: the weekly quiz pays 10 Truffles (was 200)', (await T())._dw.w.paid.qweek == 1 && (await tix()) == a0 + 10, (await tix()) - a0);
 r = await E('[...new Set([...document.querySelectorAll("[data-stq^=\'help-\']")].map(b => b.dataset.stq.split("-")[1]))]'); a0 = await tix();
 for (const q of r) { await E('document.querySelector("[data-stq=\'help-' + q + '-0\']").click()'); await W(80); } await E('document.querySelector("[data-stqgo=\'help\']").click()'); await W(250);
 ok('help-desk practice: 5 questions, all right pays 10 Truffles (was 200)', r.length == 5 && (await T())._dw.w.paid.help == 1 && (await tix()) == a0 + 10, r.length);
 // rule cards
 await E('document.querySelector("[data-rule=\'5\']").click()'); await W(200); ok('a rule card opens and is counted', /Card 6: Links, emails/.test(await E('document.querySelector("[data-rulet]").innerText')) && ((await T())._dw.w.set.rules || []).includes('5'));
 // Go: the Prize Counter, and the visit is counted by looking at the screen
 a0 = await tix(); await E('document.querySelector("[data-stt=\'v_prize\'] [data-stgo]").click()'); await W(3800);
 ok('Go opens the Prize Counter and the visit is counted (paid 1 Truffle, was 25)', (await E(app + '.state.prizesOpen')) === true && (await T())._dw.d.paid.v_prize == 1 && (await tix()) == a0 + 1, (await T())._dw.d.set);
 await E(app + '.setState({prizesOpen:false})');
 // games played today (from the save's run counts)
 await E(app + '.setP({played:{...' + app + '.P.played, snake:5, maze:1}})'); await W(3500); r = (await T())._dw.d.set.games || []; ok('finished runs in 2 games today are counted', r.includes('snake') && r.includes('maze') && !r.includes('pong'), r);
 // a new day and a new week
 r = await E(`(()=>{ const a = ${app}, o = JSON.parse(JSON.stringify(a.P.gdata.staffT)); o._dw.d.key = '2020-01-01'; o._dw.w.key = '2019-12-30'; a.setP({gdata:{...a.P.gdata, staffT:o}}); const x = WLStaff.STT._dbg.load().dw; return {d:x.d.key == WLStaff.STT._dbg.dkey(Date.now()), w:x.w.key == WLStaff.STT._dbg.wkey(Date.now()), dp:Object.keys(x.d.paid).length, wp:Object.keys(x.w.paid).length}; })()`);
 ok('a new day and a new week start fresh sets (old pay stays paid in the past)', r.d && r.w && r.dp == 0 && r.wp == 0, r);
 r = await E('(()=>{ const all = WLStaff.STT.DAY.concat(WLStaff.STT.WEEK); return {max:Math.max(...all.map(t => t.pay)), dmax:Math.max(...WLStaff.STT.DAY.map(t => t.pay)), wmin:Math.min(...WLStaff.STT.WEEK.map(t => t.pay))}; })()'); ok('pay: daily 25-50, weekly 150-300, never over 500', r.max <= 300 && r.dmax <= 50 && r.wmin >= 150, r);
 await E(app + '.openStaff("tasks")'); await W(800);
 r = await E('[document.documentElement.scrollWidth, document.querySelector(".wls-card").scrollWidth, document.querySelector(".wls-card").clientWidth]'); ok('phone size: no sideways scrolling', r[0] <= 390 && r[1] <= r[2] + 1, r);
 await p.screenshot({path:'/tmp/staff-tasks.png'});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
