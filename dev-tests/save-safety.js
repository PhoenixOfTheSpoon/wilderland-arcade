// 17c SAVE SAFETY: reproduces the reset (cloud read fails right after a reload + nothing on the device → a fresh profile used to be UPLOADED over the real save)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 // a fake cloud: one good profile (full PURE gear in the Snowball data), a switch that makes reads fail, and a log of every upload
 await p.evaluate(() => { const good = {tickets:5e6, earned:9e8, lifeTix:9e8, savedAt:Date.now() - 60000, savesV:2, username:'Jonah', gdata:{snowball:{sb:{gear:[1, 2, 3, 4, 5].map(i => ({id:i, slot:'s' + i, rar:21, lv:10})), eq:{}}}}};
   const T = window.__T = {fail:true, reads:0, ups:[], doc:{data:JSON.stringify(good)}};
   const base = {resetAt:() => 0, loadProfile:async uid => { T.reads++; if (T.fail) throw new Error('client is offline'); return {P:JSON.parse(T.doc.data), bk:null, raw:T.doc.data, prevLife:T.doc.prevLife || 0, name:'Jonah', created:'', updated:Date.now() - 60000}; },
     saveProfile:async (uid, P, meta, bk, prev) => { T.ups.push({life:P.lifeTix || 0, gear:(((P.gdata || {}).snowball || {}).sb || {gear:[]}).gear.length, prev:!!prev}); T.doc.data = JSON.stringify(P); if (prev) { T.doc.prev = prev.raw; T.doc.prevLife = prev.life; } }};
   window.WLCloud = new Proxy(base, {get:(o, k) => k in o ? o[k] : (() => Promise.resolve(null))}); });
 const lg = s => p.evaluate('(() => { const lg = ' + app + '; ' + s + ' })()');
 // the device has NO copy of this account (storage came back empty), and the cloud read fails
 await p.evaluate(() => { Object.keys(localStorage).filter(k => k.includes(':cloud:')).forEach(k => localStorage.removeItem(k)); });
 await lg(`lg.cloudLogin({uid:'u1', email:'kid@example.com'}); return 1`); await p.waitForTimeout(5000); await lg('lg.persist(true); lg.flushCloud(); return 1'); await p.waitForTimeout(400);
 const a = await p.evaluate(() => ({reads:window.__T.reads, ups:window.__T.ups.length, cloudGear:JSON.parse(window.__T.doc.data).gdata.snowball.sb.gear.length}));
 ok('a failed cloud read is retried (3 tries)', a.reads >= 3, a.reads); ok('THE BUG: with the cloud unreachable, NOTHING is uploaded (the real save is not overwritten)', a.ups == 0 && a.cloudGear == 5, a);
 ok('…and the game says so and keeps the account read-only', await lg('return lg._cloudRO === true'));
 // the connection comes back: the real save loads, and saving works again
 await p.evaluate(() => { window.__T.fail = false; }); await p.waitForTimeout(9500);
 const c = await lg(`return {ro:lg._cloudRO, tix:lg.P.tickets, gear:lg.P.gdata.snowball.sb.gear.length, user:lg.P.username}`); ok('when the cloud is reachable again the REAL save comes back (PURE gear and all)', c.ro === false && c.tix == 5e6 && c.gear == 5, c);
 await lg('lg.persist(true); lg.flushCloud(); return 1'); await p.waitForTimeout(300); const d = await p.evaluate(() => window.__T.ups.slice(-1)[0]); ok('…and uploads resume with the real save', d && d.gear == 5 && d.life >= 9e8, d);
 ok('the first upload of a session keeps the previous cloud save as one step of history', await p.evaluate(() => window.__T.ups.some(u => u.prev) && !!window.__T.doc.prev));
 // a save that is BEHIND the cloud copy is never uploaded (unless it is a deliberate reset)
 const n0 = await p.evaluate(() => window.__T.ups.length); await lg(`lg.P = {...lg.P, tickets:0, earned:0, lifeTix:0, gdata:{}}; lg.persist(true); lg.flushCloud(); return 1`); await p.waitForTimeout(300);
 ok('an emptier save than the cloud copy is refused', (await p.evaluate(() => window.__T.ups.length)) == n0 && (await p.evaluate(() => JSON.parse(window.__T.doc.data).gdata.snowball.sb.gear.length)) == 5);
 await lg(`lg.P = {...lg.P, wipeAt:Date.now()}; lg.persist(true); lg.flushCloud(); return 1`); await p.waitForTimeout(4500); ok('a deliberate reset (new wipeAt) is still allowed', (await p.evaluate(() => window.__T.ups.length)) > n0);
 ok('no errors', errs.filter(e => !e.includes('Failed to load') && !e.includes('save-safety') && !e.includes('me is not a function')).length == 0, errs.filter(e => !e.includes('Failed to load') && !e.includes('save-safety') && !e.includes('me is not a function')).slice(0, 3)); await b.close(); })();
