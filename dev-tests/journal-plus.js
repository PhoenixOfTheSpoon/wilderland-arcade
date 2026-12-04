// 23w JOURNAL: clearer side-quest list (in progress / ready / locked / finished), cartographers' jobs in the Frontier journal and in J,
// the Perfect Snowflake (Warm Below) in the J journal only once the note is found, and tracking puts them on the arrow
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : ''));
 await world(); await D('wm.adm.tutorial("skip"); d.W.met = 1;');
 const J = `const A = window.Arcade; const J = () => { d.sq.journal(); const P = d.p3.panel()(); return P; }, side = () => { const s0 = d.W; let P = J(); let n = 0; while (!/Side quests/.test(P.title) && n++ < 3) { P.rows[0].fn(); P = d.p3.panel()(); } return P; };`;
 let r = await D(`${J} const P = side(); return {title:P.title, rows:P.rows.map(q => q.n)}`);
 const heads = r.rows.filter(n => /^━━/.test(n));
 ok('the side-quest journal is grouped: in progress first, then ready to start, locked, finished (headers only when not empty)', /Side quests/.test(r.title) && heads.length >= 1 && heads.every(h => /IN PROGRESS|READY TO START|LOCKED|FINISHED/.test(h)), heads);
 const order = ['IN PROGRESS', 'READY', 'LOCKED', 'FINISHED'].map(k => r.rows.findIndex(n => n.includes(k))).filter(i => i >= 0);
 ok('…in that order', order.every((v, i) => !i || v > order[i - 1]), order);
 r = await D(`const A = window.Arcade; return {snow:A.snowJournalExtra(d.W).filter(q => /Snowflake|Warm Below|Keeper|Tansy/.test(q.n + q.d)).length}`); ok('THE SECRET: no Perfect Snowflake row before the Last Keeper’s note', r.snow == 0, r);
 r = await D(`${J} d.W.ug = d.W.ug || {}; d.W.wb = {v:1, note:1}; const a = A.snowJournalExtra(d.W)[0]; d.W.wb.jar = 1; const b2 = A.snowJournalExtra(d.W)[0]; const P = side(); const row = P.rows.find(q => /Perfect Snowflake/.test(q.n)); row.fn(); const pin = d.FQ ? null : null; return {a:a.d, b:b2.d, inJ:!!row, btn:b2.btn}`);
 ok('the Perfect Snowflake is in the regular J journal with its next step (the jar, then Storm Peak)', /cold jar/.test(r.a) && /Storm Peak/.test(r.b) && r.inJ && r.btn == 'Track', r);
 r = await D(`const A = window.Arcade; const FQ = A.snowJournalPlus; const t = FQ.myTrack(); const W = d.W; return {t, pin:W.fr && W.fr.pin}`);
 ok('Track puts the Perfect Snowflake on the arrow (pointing at Storm Peak)', r.t && r.t.id == 'wb' && r.pin == 1, r);
 r = await D(`const A = window.Arcade; d.W.wb.carry = {seed:3, melt:12, cracks:0, camp:0, walk:[]}; const a = A.snowJournalExtra(d.W)[0].d; d.W.wb.carry.camp = 1; const b2 = A.snowJournalExtra(d.W)[0].d; d.W.wb = {v:1, note:1, jar:1, open:1, act:2, d:{}}; const c = A.snowJournalExtra(d.W)[0]; return {a, b:b2, c:c.n + ' · ' + c.d}`);
 ok('…then Camp Cocoa, then the walk down; after the door opens it shows the Warm Below’s current goal', /Camp Cocoa/.test(r.a) && /WALK every Underground stair/.test(r.b) && /Warm Below/.test(r.c) && /Weavers/.test(r.c), r);
 // cartographers
 const cq = await D(`const A = window.Arcade; const M = A.snowJournalPlus.marks(); d.W.fr = d.W.fr || {v:1}; d.W.fr.cq = d.W.fr.cq || {}; return {marks:M.length, ids:M.slice(0, 3).map(m => m.id)}`);
 ok('found the Frontier region stones', cq.marks > 0, cq);
 r = await D(`const A = window.Arcade; const W = d.W, id = ${JSON.stringify(cq.ids[0])}, id2 = ${JSON.stringify(cq.ids[1])}; W.fr.cq[id] = {i:0, s:1}; W.fr.cq[id2] = {i:1, s:0, done:1}; const L = A.snowJournalPlus.cqList(); const fq = wm.dbg().FQ || null; return {L:L.map(q => [q.n, q.g, q.done])}`);
 ok('the cartographer jobs you started are listed with their next step (and a bought map as finished)', r.L.length == 2 && r.L.some(q => !q[2] && q[1].length > 5) && r.L.some(q => q[2]), r);
 r = await D(`${J} const P = side(); const rows = P.rows.map(q => q.n); return rows.filter(n => /The map of/.test(n))`);
 ok('…in the J journal’s Frontier rows', r.length >= 1, r);
 await D(`d.p3.closePanel(); window.Arcade.snowJournalPlus.fq().key('8'); return 1`);
 r = await D(`const P = d.p3.panel() && d.p3.panel()(); return P ? {title:P.title, sec:P.rows.filter(q => /CARTOGRAPHERS/.test(q.n)).map(q => q.n), jobs:P.rows.filter(q => /The map of/.test(q.n)).map(q => q.n + ' · ' + q.d), sub:P.sub} : null`);
 ok('the Frontier journal (8) has a Cartographers’ jobs section with the job in progress', r && r.sec.length == 1 && r.jobs.length >= 1 && /NEXT:/.test(r.jobs[0]), r);
 r = await D(`const A = window.Arcade; const P = d.p3.panel()(); const row = P.rows.find(q => /The map of/.test(q.n) && q.ok); row.fn(); const t = A.snowJournalPlus.myTrack(); return {t, tgt:t ? A.snowJournalPlus.cqTarget(t.id) : null}`);
 ok('Track on a cartographer job puts it on the arrow (with a real place to go)', r.t && /^cq:/.test(r.t.id) && r.tgt && r.tgt.x > 0, r);
 r = await D(`const A = window.Arcade; d.W.sqTrack = null; const FQ = null; const W = d.W; W.fr.pin = 0; return A.snowJournalPlus.myTrack()`); ok('choosing the main story stops the extra track', r == null, r);
 r = await D(`const A = window.Arcade; const W = d.W; const rows = A.snowJournalExtra(W).filter(q => /The map of/.test(q.n)); if (!rows.length) return {rows:0}; const t0 = A.snowJournalPlus.myTrack(); W.fr.xT = null; rows[0].fn(); const t = A.snowJournalPlus.myTrack(); const rows2 = A.snowJournalExtra(W).filter(q => /The map of/.test(q.n)); return {rows:rows.length, n:rows[0].n, d:rows[0].d, t:t && t.id, btn:rows2[0].btn}`);
 ok('24s: the regular Journal lists the cartographer job with Track, and Track puts it on the arrow', r.rows >= 1 && /^cq:/.test(r.t || '') && r.btn == 'Tracking', r);
 r = await D(`const A = window.Arcade; const W = d.W; const keep = W.fr.cq; W.fr.cq = {}; const rows = A.snowJournalExtra(W).map(q => q.n + ': ' + q.d); W.fr.cq = keep; return rows`);
 ok('24s: with no job yet, the Journal says how to get one', r.some(x => /Cartographers: No map job yet/.test(x)), r);
 ok('no errors', errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length == 0, errs.slice(0, 3));
 await b.close(); })();
