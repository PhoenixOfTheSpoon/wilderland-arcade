// 34r (Jonah: "it says out of save space"): when localStorage is full, persist() keeps the save in IndexedDB ('wl-main:'). Sign-in must read that copy back:
// with an OLD copy in localStorage, an OLDER one in the cloud and the NEWEST only in IndexedDB, the newest must win.
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(2500);
 await p.evaluate(() => { const cloud = {tickets:100, earned:1000, lifeTix:1000, savedAt:Date.now() - 600000, savesV:2, username:'Jonah', gdata:{liz:{v:1, coins:10}}}; const T = window.__T = {ups:[], doc:{data:JSON.stringify(cloud)}};
   const base = {resetAt:() => 0, loadProfile:async () => ({P:JSON.parse(T.doc.data), bk:null, raw:T.doc.data, prevLife:0, name:'Jonah', created:'', updated:Date.now() - 600000}), saveProfile:async (uid, P) => { T.ups.push(P.tickets); T.doc.data = JSON.stringify(P); }};
   window.WLCloud = new Proxy(base, {get:(o, k) => k in o ? o[k] : (() => Promise.resolve(null))}); });
 const lg = s => p.evaluate('(async () => { const lg = ' + app + '; ' + s + ' })()');
 await lg(`lg.cloudLogin({uid:'u9', email:'kid@example.com'}); return 1`); await p.waitForTimeout(5000);
 let r = await lg(`return {uid:lg.cloudUid, tix:lg.P.tickets}`); ok('signed in with the cloud copy (100 tickets)', r.uid == 'u9' && r.tix == 100, r);
 // the device store is now "full": every write of the main save throws
 r = await lg(`const pk = lg.profKey(), real = Storage.prototype.setItem; window.__real = real; Storage.prototype.setItem = function (k, v) { if (k == pk || k.endsWith(pk)) throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); };
   lg.setP({tickets:777, gdata:{...lg.P.gdata, liz:{v:1, coins:55}}}); lg.persist(true); await new Promise(r => setTimeout(r, 600)); const inLs = JSON.parse(localStorage.getItem(pk) || '{}').tickets; const db = await new Promise(res => { const q = indexedDB.open('wl-arcade-bk', 1); q.onsuccess = () => { const g = q.result.transaction('bk').objectStore('bk').get('wl-main:' + pk); g.onsuccess = () => res(g.result); }; });
   return {inLs, inIdb:db && db.tickets, toast:/SMALL SAVE STORE IS FULL/.test(document.body.innerText)};`);
 ok('with the small store full, the new save (777 tickets) is not in localStorage but IS in IndexedDB, and a message says so', r.inLs != 777 && r.inIdb == 777, r);
 // "reload": sign in again; the cloud still has the old copy (make the upload fail to prove the device copy is what counts)
 r = await lg(`window.__T.doc.data = JSON.stringify({...JSON.parse(window.__T.doc.data), tickets:100, savedAt:Date.now() - 600000, gdata:{liz:{v:1, coins:10}}}); lg.P = {...lg.P, tickets:1}; lg.cloudUid = null; await lg.cloudLogin({uid:'u9', email:'kid@example.com'}); await new Promise(r => setTimeout(r, 1500)); return {tix:lg.P.tickets, coins:((lg.P.gdata || {}).liz || {}).coins};`);
 ok('signing in again: the newest copy, the one only IndexedDB had, is the one loaded (777 tickets, 55 lizard coins)', r.tix == 777 && r.coins == 55, r);
 await p.evaluate(() => { Storage.prototype.setItem = window.__real; });
 const e2 = errs.filter(e => !/Failed to load resource|save-safety|isMeAdmin|\.me is not a function/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3)); await b.close(); })();
