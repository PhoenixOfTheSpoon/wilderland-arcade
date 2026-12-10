// 30a: the Manager's Events tab (opens the Events pane) and Remove score (Leaderboards top 10 and Flagged scores), two taps each. Rules: canEvents (68 on the emulator).
const L = require('./lib.js');
(async()=>{ const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const STUB = uid => `(()=>{ const off = () => () => {}; window.__rm = []; window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => ({'u-mgr':{r:'mg', n:'Mgr'}, 'u-head':{r:'hm', n:'Hed'}, 'u-mod':{r:'mo', n:'Moe'}}), staffLog:() => [], myUid:() => '${uid}', setStaff:async () => {}, chatListen:cb => { cb([]); return () => {}; }, ownerUid:() => 'u-owner',
   staffX:{probe:async () => true, probe3:async () => true, mutes:off, log:cb => { cb([]); return () => {}; }, chatCtl:() => ({}), myFlagOk:() => () => {}, mute:async () => {}, note:async () => {}, reports:cb => { cb([]); return () => {}; },
     flags:cb => { cb([{id:'f1', uid:'u-zed', g:'snake', s:999999, u:'Zed', at:Date.now()}, {id:'f2', uid:'u-owner', g:'snake', s:5, u:'Boss', at:Date.now()}]); return () => {}; },
     top:async g => [{id:'u-zed', uid:'u-zed', u:'Zed', s:999999}, {id:'u-owner', uid:'u-owner', u:'Boss', s:500}, {id:'u-head', uid:'u-head', u:'Hed', s:400}],
     flagScore:async () => {}, removeScore:async (row, game, rank) => { window.__rm.push([row.uid, game, rank]); }}}); window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => false}); })()`;
 const go = async (uid) => { const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1200, height:900}}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms); await W(6000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(STUB(uid)); await E(app + '.openStaff("chat")'); await W(2000); return {b, p, errs, app, E, W}; };
 const tabs = E => E('[...document.querySelectorAll(".wls-tab")].map(x => x.dataset.tab).join()'), click = (E, t) => E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "' + t + '").click()');
 // ---- the Manager ----
 let {b, p, errs, app, E, W} = await go('u-mgr');
 let r = await tabs(E); ok('the Manager has an Events tab', r.split(',').includes('events'), r);
 await click(E, 'events'); await W(300); r = await E('(document.querySelector("[data-openevents]") || {}).textContent'); ok('it has an "Open the Events pane" button', r == 'Open the Events pane', r);
 await E('document.querySelector("[data-openevents]").click()'); await W(2500); r = await E('({pane:!!document.querySelector(".wlev"), tabs:[...document.querySelectorAll(".wlev-tab")].map(x => x.textContent).join()})');
 ok('the Events pane opens for the Manager (Locks, Spotlight, Chaos)', r.pane && /Locks/.test(r.tabs) && /Spotlight/.test(r.tabs), r);
 await E('(()=>{ const x = document.querySelector(".wlev"); if (x) x.remove(); })()'); await p.keyboard.press('Escape'); await W(300);
 await E(app + '.openStaff("chat")'); await W(1200);
 // Leaderboards: Remove score, two taps, never on the owner's score
 await click(E, 'boards'); await W(300); await E('document.querySelector("[data-load]").click()'); await W(500);
 r = await E('[...document.querySelectorAll(".wls-row")].filter(x => /^\\d+\\./.test(x.innerText)).map(x => x.innerText.split("\\n")[0] + ":" + !!x.querySelector("[data-rmscore]"))');
 ok('Leaderboards: a Remove score button on players only, never on the owner or any staff member (30r, Q206)', r.join() == '1. Zed:true,2. Boss:false,3. Hed:false', r);
 await E('document.querySelector("[data-rmscore]").click()'); await W(200); r = await E('({btn:document.querySelector("[data-rmscore]").textContent, rm:__rm.length})'); ok('the first tap only asks "Sure? Remove it"', r.btn == 'Sure? Remove it' && r.rm == 0, r);
 await E('document.querySelector("[data-rmscore]").click()'); await W(400); r = await E('({rm:__rm[0], rows:[...document.querySelectorAll(".wls-row")].filter(x => /^\\d+\\./.test(x.innerText)).length})');
 ok('the second tap removes it (the game, the player and the Manager rank are sent) and the row goes', r.rm && r.rm[0] == 'u-zed' && r.rm[1] == 'snake' && r.rm[2] == 'mg' && r.rows == 2, r);
 // Flagged scores
 await click(E, 'scores'); await W(300); r = await E('[...document.querySelectorAll(".wls-row")].filter(x => /snake/.test(x.innerText)).map(x => x.innerText.split("\\n")[0] + ":" + !!x.querySelector("[data-rmflag]"))');
 ok('Flagged scores: Remove score on the flagged player, not on the owner', r.join() == 'Zed:true,Boss:false', r);
 await E('document.querySelector("[data-rmflag]").click()'); await W(150); await E('document.querySelector("[data-rmflag]").click()'); await W(400);
 r = await E('({rm:__rm[1], txt:[...document.querySelectorAll(".wls-row")].find(x => /Zed/.test(x.innerText)).innerText})'); ok('two taps remove the flagged score; the row then says "Score removed" (the flag stays for the owner)', r.rm && r.rm[0] == 'u-zed' && /Score removed/.test(r.txt), r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (Manager)', !e1.length, e1.slice(0, 3)); await b.close();
 // ---- a Moderator: none of it ----
 ({b, p, errs, app, E, W} = await go('u-mod'));
 r = await tabs(E); ok('a Moderator has no Events tab', !r.split(',').includes('events'), r);
 await click(E, 'boards'); await W(300); await E('document.querySelector("[data-load]").click()'); await W(500); r = await E('document.querySelectorAll("[data-rmscore]").length'); ok('and no Remove score buttons', r == 0, r);
 r = await E(`(()=>{ const t = [...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "scores"); if (t) t.click(); return document.querySelectorAll("[data-rmflag]").length; })()`); ok('not on flagged scores either', r == 0, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (Moderator)', !e2.length, e2.slice(0, 3)); await b.close(); })();
