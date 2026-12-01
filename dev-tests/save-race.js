// 17k SAVE SAFETY 2 (the real cause of the Nov 30 Kingdom resets): after a reload the arcade boots as a GUEST while the cloud save loads.
// Opening Snowball in that gap ran the game on the guest's data; when the cloud profile arrived it was swapped in UNDER the running game,
// and the game's next save wrote the guest's Kingdom over the real one. Now: the game closes before the swap, and can only write to the profile it opened under.
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await p.evaluate(() => { const good = {tickets:5e6, earned:9e8, lifeTix:9e8, savedAt:Date.now() - 60000, savesV:2, username:'Jonah', econV:5, achV:2, founderChk:1, gdata:{snowball:{sb:{frost:20686560, bank:4456196565, gear:[1, 2, 3, 4, 5].map(i => ({id:i, slot:'s' + i, rar:21, lv:10})), eq:{}, ow:{loki:20, met:1}}}}};
   const T = window.__T = {ups:[], doc:{data:JSON.stringify(good)}};
   const base = {resetAt:() => 0, loadProfile:async uid => { await new Promise(r => setTimeout(r, 2500)); return {P:JSON.parse(T.doc.data), bk:null, raw:T.doc.data, prevLife:0, name:'Jonah', created:'', updated:Date.now() - 60000}; },
     saveProfile:async (uid, P) => { T.ups.push((((P.gdata || {}).snowball || {}).sb || {}).frost); T.doc.data = JSON.stringify(P); }};
   window.WLCloud = base; Object.keys(localStorage).filter(k => k.includes(':cloud:')).forEach(k => localStorage.removeItem(k)); });
 const lg = s => p.evaluate('(() => { const lg = ' + app + '; ' + s + ' })()');
 await lg(`lg.cloudLogin({uid:'u1', email:'kid@example.com'}); return 1`);   // the slow cloud read starts…
 await p.waitForTimeout(300); await lg('lg.open("snowball"); return 1'); await p.waitForTimeout(1200);   // …and the player opens Snowball as a guest meanwhile
 const g0 = await lg('return [lg.mounted, lg.cloudUid, lg.state.game, lg.state.authOpen, !!lg._tabOff]'); ok('the game opened on the guest profile while the cloud save was loading', g0[0] == 'snowball' && !g0[1], g0);
 const guestFrost = await p.evaluate(() => window.Arcade._dbg.snow().PERM.frost); ok('it is showing the GUEST Kingdom (no Frost Crystals)', !(guestFrost > 100), guestFrost);
 await p.waitForTimeout(2500);   // the cloud profile arrives
 const a = await lg(`return {uid:lg.cloudUid, game:lg.state.game, mounted:lg.mounted, frost:lg.P.gdata.snowball.sb.frost, gear:lg.P.gdata.snowball.sb.gear.length}`);
 ok('when the cloud profile arrives the guest game is closed', a.uid == 'u1' && !a.game && !a.mounted, a); ok('the real Kingdom save is untouched', a.frost == 20686560 && a.gear == 5, a);
 // even a stale game object that survives can't write across profiles
 const st = await lg(`lg.mounted = 'snowball'; lg._mountPk = 'wl-arcade-v1'; const before = lg.P.gdata.snowball.sb.frost; try { window.Arcade._dbg.snow().savePerm && window.Arcade._dbg.snow().savePerm(); } catch (e) {} const sv = lg.saveGame(); lg.mounted = null; return [before, lg.P.gdata.snowball.sb.frost, sv]`);
 ok('a game opened under another profile cannot save into this one', st[0] == st[1] && st[1] == 20686560 && st[2] === false, st);
 await lg('lg.persist(true); lg.flushCloud(); return 1'); await p.waitForTimeout(500); const ups = await p.evaluate(() => window.__T.ups); ok('every upload carries the real Kingdom save', ups.length > 0 && ups.every(f => f == 20686560), ups);
 await lg('lg.open("snowball"); return 1'); await p.waitForTimeout(1200); ok('opening Snowball now loads the real Kingdom', (await p.evaluate(() => window.Arcade._dbg.snow().PERM.frost)) == 20686560);
 ok('no errors', errs.filter(e => !e.includes('Failed to load') && !e.includes('save-safety')).length == 0, errs.slice(0, 3)); await b.close(); })();
