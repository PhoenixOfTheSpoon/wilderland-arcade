// 29a: STAFF TASKS stage 3: milestones (lifetime, 500 each, the flag ones locked), the ladder art, the owner's "recommended rank up" tag.
const L = require('./lib.js');
const pd = n => String(n).padStart(2, '0'), day = k => { const d = new Date(Date.now() - k*864e5); return d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()); };
(async()=>{ const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 // ---- a Helper, 6 days on duty so far ----
 const seed = {_dw:{days:[day(6), day(5), day(4), day(3), day(2), day(1)], dn:6, cis:[]}, _ms:{wel:Array.from({length:24}, (x, i) => 'w' + i), cats:['fair', 'chat', 'priv', 'rep', 'guide'], paid:{}}};
 let {b, p, errs, app} = await L.start({ctx:{viewport:{width:390, height:800}, hasTouch:true}, save:{tickets:1000, earned:1e6, gdata:{staffT:seed}}});
 let E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), T = () => E(app + '.P.gdata.staffT');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ window.__rows = []; window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-me':{r:'he', n:'Me'}}), staffLog:() => [], myUid:() => 'u-me', setStaff:async () => {}, chatListen:cb => { window.__chatCb = cb; cb(window.__rows); return () => {}; }, staffX:{probe:async () => { throw new Error('no'); }}}); window.__ev = []; window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false, active:() => window.__ev}); })()`);
 const t0 = await E(app + '.P.truffles || 0');   /* 30m: Truffles */ await E(app + '.openStaff("tasks")'); await W(3500);
 let r = await T(); ok('the 7th day on duty: the One Week milestone pays 500', r._dw.dn == 7 && r._ms.paid.d7 == 1, {dn:r._dw.dn, paid:r._ms.paid});
 let t = await E('document.querySelector(".wls-card").innerText'); ok('the shelf: 8 milestones, the two flag ones say coming soon', (await E('document.querySelectorAll("[data-ms]").length')) == 8 && (t.match(/coming soon/g) || []).length == 2, t.match(/MILESTONES[\s\S]{0,80}/));
 ok('One Month shows how far along it is', /7 of 30/.test(t));
 await E('window.__rows = Array.from({length:8}, (x, i) => ({id:"o" + i, uid:"old" + (i % 2), u:"Old", t:"x", at:Date.now() - 600e3 + i*1000})).concat([{id:"n1", uid:"u-newbie", u:"New", t:"hi all", at:Date.now() - 120e3}, {id:"me", uid:"u-me", u:"Me", t:"welcome!", at:Date.now() - 60e3}]); __chatCb(window.__rows)'); await W(500);
 r = await T(); ok('the 25th new player welcomed: Warm Welcome pays', r._ms.wel.length == 25 && r._ms.paid.wel25 == 1, r._ms.wel.length);
 r = await E('[...document.querySelectorAll("[data-stq^=\'rqqz:he_priv\']")].length'); const ids = await E('[...new Set([...document.querySelectorAll("[data-stq^=\'rqqz:he_desk\']")].map(b => b.dataset.stq.split("-")[1]))]');
 // pass a mentoring question set? the Helper list has no mentoring quiz: add the category through a senior's quiz record directly
 await E('WLStaff.STT.note("rq", "hh_mentor")'); await W(400); r = await T(); ok('a quiz in the sixth category: Scholar pays', r._ms.cats.length == 6 && r._ms.paid.quiz6 == 1, r._ms.cats);
 await E('window.__ev = [{k:"mult"}]'); await W(3600); r = await T(); ok('on duty during a live event: Event Hand pays', r._ms.ev == 1 && r._ms.paid.ev1 == 1);
 const paid = (await E(app + '.P.truffles || 0')) - t0; ok('four milestones paid 100 Truffles in all (was 2,000 tickets; plus small task pay), never twice', paid >= 100 && paid < 135, paid);
 await E('WLStaff.STT.note("rq", "hh_mentor"); WLStaff.STT.note("event")'); await W(500); ok('no milestone pays twice', (await E(app + '.P.truffles || 0')) - t0 == paid);
 r = await E('({n:document.querySelectorAll("[data-lad]").length, here:[...document.querySelectorAll("[data-lad]")].filter(x => /YOU ARE HERE/.test(x.innerText)).map(x => x.dataset.lad), done:[...document.querySelectorAll("[data-lad]")].filter(x => /✓/.test(x.innerText)).map(x => x.dataset.lad)})');
 ok('the ladder: 16 badges, "you are here" on Helper, the two below ticked', r.n == 16 && r.here.join() == 'he' && r.done.join() == 'th,jh', r);
 r = await E('[document.documentElement.scrollWidth, document.querySelector(".wls-card").scrollWidth <= document.querySelector(".wls-card").clientWidth + 1]'); ok('phone size: no sideways scrolling', r[0] <= 390 && r[1], r);
 await p.screenshot({path:'/tmp/stt3.png', fullPage:false});
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close();
 // ---- the owner's Hire and manage list ----
 ({b, p, errs, app} = await L.start({ctx:{viewport:{width:1200, height:900}}}));
 E = s => p.evaluate(s); W = ms => p.waitForTimeout(ms);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ const off = () => () => {}; window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-a':{r:'he', n:'Amy'}, 'u-b':{r:'jh', n:'Bob'}, 'u-c':{r:'mg', n:'Cat'}}), staffLog:() => [], myUid:() => 'u-owner', setStaff:async () => {}, chatListen:cb => { cb([]); return () => {}; }, ownerUid:() => 'u-owner',
   staffX:{probe:async () => true, probe3:async () => true, mutes:off, reports:off, flags:off, log:cb => { cb([]); return () => {}; }, ready:cb => { cb([{by:'u-a', rank:'he', what:'finished rank tasks'}, {by:'u-b', rank:'th', what:'finished rank tasks'}, {by:'u-c', rank:'mg', what:'finished rank tasks'}]); return () => {}; }, chatCtl:() => ({})}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => true}); })()`);
 await E(app + '.openStaff("manage")'); await W(2500);
 r = await E('[...document.querySelectorAll("[data-ready]")].map(x => x.dataset.ready + ":" + x.textContent)');
 ok('Hire and manage: "recommended rank up" on Amy (finished every Helper task); not on Bob (that was his old rank) and not on the Manager (top rank)', r.length == 1 && /^u-a:RECOMMENDED RANK UP · finished every Helper task/.test(r[0]), r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
