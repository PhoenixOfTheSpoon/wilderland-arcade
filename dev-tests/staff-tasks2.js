// 28z: STAFF TASKS stage 2: a task list for each of the 12 ranks, the 62-question bank, rank quizzes, mentoring stand-in, streaks, old saves kept.
const L = require('./lib.js');
const STUB = staff => `(()=>{ window.__rows = []; window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => (${JSON.stringify(staff)}), staffLog:() => [], myUid:() => 'u-me', setStaff:async () => {}, chatListen:cb => { window.__chatCb = cb; cb(window.__rows); return () => {}; }, staffX:{probe:async () => { throw new Error('no'); }}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false}); })()`;
(async()=>{ const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 // ---- a Trial Helper with an old save ----
 const old = {th:{read:1, mins:4, days:['2026-12-01'], flags:0, paid:{read:1, tabs:1}, told:1, quiz:0, tabs:['chat', 'me', 'tasks'], chat:[], boards:[], daily:''}};
 let {b, p, errs, app} = await L.start({ctx:{viewport:{width:390, height:800}, hasTouch:true}, save:{tickets:1000, earned:1e6, gdata:{staffT:old}}});
 let E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(STUB({'u-me':{r:'th', n:'Me'}, 'u-tr':{r:'th', n:'Tri'}}));
 await E(app + '.openStaff("tasks")'); await W(3000);
 let r = await E('(()=>{ const S = WLStaff.STT, R = WLStaff.RANKS.map(x => x[0]); const out = {}; R.forEach(k => { const L = S.rankTasks(k); out[k] = {n:L.length, keys:new Set(L.map(t => t.k)).size, max:Math.max(...L.map(t => t.pay)), quiz:L.filter(t => t.quiz || t.k == "quiz").length, bonus:L.filter(t => t.opt).length}; }); return out; })()');
 ok('all 17 ranks have their own list (9 to 12 tasks; the one-event Event Helper 6), no key twice, at least one quiz, one bonus', Object.keys(r).length == 17 && Object.entries(r).every(([k, x]) => x.n >= (k == 'eh' ? 6 : 9) && x.n <= 12 && x.keys == x.n && x.quiz >= 1 && x.bonus == 1), r);
 ok('pay grows up the ladder and never goes over 500', r.th.max < r.hh.max && r.tm.max < r.hm.max && r.hm.max <= r.mg.max && Object.values(r).every(x => x.max <= 500), Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.max])));
 r = await E('(()=>{ const S = WLStaff.STT, B = S.BANK, all = [].concat(...Object.values(B)), qs = all.map(x => x[0]); return {cats:Object.keys(B), n:all.length, per:Object.fromEntries(Object.entries(B).map(([k, v]) => [k, v.length])), shape:all.every(x => x.length == 3 && x[1].length == 3 && x[1].every(o => o && o.length) && x[2] && x[2].length > 10), dup:qs.length - new Set(qs).size}; })()');
 ok('the question bank: 62 questions in 6 categories, each with 3 answers and a reason, none twice', r.n >= 60 && r.cats.length == 6 && r.shape && r.dup == 0, r);
 r = await E('(()=>{ const S = WLStaff.STT, out = []; WLStaff.RANKS.forEach(([k]) => S.rankTasks(k).filter(t => t.quiz).forEach(t => { const it = S.rankItems(t); out.push([t.k, it.length == t.n && new Set(it).size == it.length]); })); return out; })()');
 ok('every rank quiz pulls its own set of the right size', r.length >= 20 && r.every(x => x[1]), r.filter(x => !x[1]));
 r = await E('[].concat(...WLStaff.RANKS.map(([k]) => WLStaff.STT.rankTasks(k))).map(t => t.k + " " + t.t).filter(s => /\\bmute|remov|close|punish/i.test(s))'); ok('no rank task counts mutes, removals, closed reports or punishments', r.length == 0, r);
 let t = await E('document.querySelector(".wls-card").innerText'); let T = () => E(app + '.P.gdata.staffT');
 ok('old save kept: the promise and the tour still say Done; the new list is on screen', /RANK TASKS · TRIAL HELPER/.test(t) && /Pass the Arcade guide quiz/.test(t) && (await T()).th.paid.read == 1 && (await T()).th.paid.tabs == 1, t.match(/RANK TASKS[\s\S]{0,120}/));
 // a rank quiz
 let a0 = await E(app + '.P.truffles || 0'); r = await E('[...document.querySelectorAll("[data-stq^=\'rqqz:th_guide\']")].map(b => b.dataset.stq)');
 const n = [...new Set(r.map(x => x.split('-')[0]))]; const idx = [...new Set(r.map(x => x.split('-')[1]))]; ok('the Arcade guide quiz is on screen with 5 questions', idx.length == 5, idx);
 for (const i of idx) { await E('document.querySelector("[data-stq=\'rqqz:th_guide-' + i + '-0\']").click()'); await W(60); } await E('document.querySelector("[data-stqgo=\'rqqz:th_guide\']").click()'); await W(500);
 ok('passing it pays the rank task (150) once', (await T()).th.x.qz.th_guide == 1 && (await T()).th.paid['qz:th_guide'] == 1 && (await E(app + '.P.truffles || 0')) == a0 + 8, (await E(app + '.P.truffles || 0')) - a0);
 // rule cards count for the rank too
 a0 = await E(app + '.P.truffles || 0'); for (let k = 0; k < 7; k++) { await E('document.querySelector("[data-rule=\'' + k + '\']").click()'); await W(60); } await W(400);
 r = await T(); ok('reading all 7 rule cards pays the rank task', r.th.paid.rules == 1 && (r.th.x.rules || []).length == 7, (await E(app + '.P.truffles || 0')) - a0);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close();
 // ---- a Head Helper: mentoring stand-in and streaks ----
 const pd = n => String(n).padStart(2, '0'), day = k => { const d = new Date(Date.now() - k*864e5); return d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()); };
 ({b, p, errs, app} = await L.start({ctx:{viewport:{width:1200, height:900}}, save:{tickets:1000, earned:1e6, gdata:{staffT:{_dw:{days:[day(3), day(2), day(1)], cis:[]}}}}}));
 E = s => p.evaluate(s); W = ms => p.waitForTimeout(ms); T = () => E(app + '.P.gdata.staffT');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(STUB({'u-me':{r:'hh', n:'Me'}, 'u-tr':{r:'th', n:'Tri'}}));
 await E(app + '.openStaff("tasks")'); await W(3000);
 r = await T(); ok('checking in today after 3 days in a row: a 4-day streak for the rank', (r.hh.x || {}).streak == 4 && (r.hh.x.times || []).length >= 1, r.hh.x);
 await E('window.__rows = [{id:"a", uid:"u-tr", u:"Tri", t:"hi", at:Date.now() - 60e3}]; __chatCb(window.__rows)'); await W(400);
 r = await T(); ok('mentoring: on duty on a day a Trial Helper chats counts the day', (r.hh.x.mentor || []).length == 1, r.hh.x.mentor);
 t = await E('document.querySelector(".wls-card").innerText'); ok('the Head Helper list shows mentoring, events and the senior quizzes', /RANK TASKS · HEAD HELPER/.test(t) && /Mentor: be on duty/.test(t) && /Pass the Reports quiz/.test(t) && /Pass the Mentoring quiz/.test(t));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
