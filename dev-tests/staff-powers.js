// 28g: STAFF POWERS stage 3. The database is a small JS MODEL of the stage 3 rules (same checks). The real firestore.rules were NOT run here.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:390,height:800}, hasTouch:true}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 const STUB = `(()=>{ const IDS = ["th","jh","he","sh","hh","tm","jm","mo","sm","hm","ha","mg"], N = r => IDS.indexOf(r) + 1, deny = () => { const e = new Error("permission-denied"); e.code = "permission-denied"; return e; };
   window.__d = {staff:{"u-trial":{r:"th", n:"Tri"}, "u-help":{r:"he", n:"Hel"}, "u-mod":{r:"mo", n:"Moe"}, "u-head":{r:"hm", n:"Hed"}}, mutes:{}, hides:{}, kicks:{}, ctl:{slow:false, off:false}, log:[], flagged:[], reports:[], flags:[], owner:"owner1"};
   const rk = u => (__d.staff[u] || {}).r || "", isO = () => __uid == __d.owner, any = () => N(rk(__uid)) > 0, canClose = () => ["hh","mo","sm","hm","ha","mg"].includes(rk(__uid)), canSee = () => ["he","sh","hh","mo","sm","hm","ha","mg"].includes(rk(__uid)), canSwitch = () => ["hm","ha","mg"].includes(rk(__uid)), canActOn = u => u != __uid && u != __d.owner && N(rk(u)) < N(rk(__uid));
   const cap = () => { const n = N(rk(__uid)); return (isO() || n == 5 || n >= 8) ? 1440 : n <= 2 ? 12 : 65; };
   const logIt = (rank, what, target, n) => { if (!(isO() || any()) || rank != (isO() ? "owner" : rk(__uid))) throw deny(); return {by:__uid, rank, what, target, n, at:Date.now()}; };
   const CH = [{id:"m1", u:"Zed", uid:"u-zed", t:"hello there"}, {id:"m2", u:"Hed", uid:"u-head", t:"I am a head mod"}, {id:"m4", u:"Boss", uid:"owner1", t:"owner here"}]; let chatCb = null;
   const emit = () => chatCb && chatCb(CH.filter(m => !(__d.gone || []).includes(m.id)).map(m => __d.hides[m.id] ? Object.assign({hid:__d.hides[m.id].by}, m) : m));
   window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => __d.staff, staffLog:() => [], myUid:() => __uid, ownerUid:() => __d.owner, setStaff:async () => { if (!isO()) throw deny(); }, chatListen:(cb, opt) => { chatCb = cb; window.__chatAll = !!(opt && opt.all); emit(); return () => {}; }, report:async () => {},
     staffX:{ probe:async rep => { if (!(isO() || any())) throw deny(); if (rep && !(isO() || canSee())) throw deny(); return true; }, probe3:async () => true,
       mutes:cb => { cb(Object.keys(__d.mutes).map(u => Object.assign({uid:u}, __d.mutes[u]))); return () => {}; }, reports:cb => { cb(__d.reports); return () => {}; }, flags:cb => { cb(__d.flags); return () => {}; }, log:cb => { cb(__d.log.slice().reverse()); return () => {}; },
       mute:async (u, n, mins, rank) => { if (!(mins > 0 && mins <= cap()) || !(isO() || (any() && canActOn(u)))) throw deny(); const l = logIt(rank, "mute " + mins + " min", u, n); __d.mutes[u] = {until:Date.now() + mins*60000, by:__uid, n}; __d.log.push(l); },
       unmute:async (u, n, rank) => { if (!(isO() || (canClose() && canActOn(u)) || (any() && __d.mutes[u] && __d.mutes[u].by == __uid))) throw deny(); const l = logIt(rank, "unmute", u, n); delete __d.mutes[u]; __d.log.push(l); },
       removeMsg:async (id, u, n, rank) => { if (!(isO() || (canClose() && canActOn(u)))) throw deny(); const l = logIt(rank, "remove message", u, n); (__d.gone = __d.gone || []).push(id); __d.log.push(l); emit(); },
       hideMsg:async (id, u, n, rank) => { const m = CH.find(x => x.id == id); if (!m || m.uid != u || !(isO() || (any() && canActOn(u)))) throw deny(); const l = logIt(rank, "hide message", u, n); __d.hides[id] = {by:__uid, uid:u}; __d.log.push(l); emit(); },
       showMsg:async (id, u, n, rank) => { if (!(isO() || canClose() || (any() && __d.hides[id] && __d.hides[id].by == __uid))) throw deny(); const l = logIt(rank, "show message again", u, n); delete __d.hides[id]; __d.log.push(l); emit(); },
       chatCtl:() => Object.assign({}, __d.ctl),
       setChatCtl:async (patch, rank) => { const next = Object.assign({}, __d.ctl, patch); if (!(isO() || (canClose() && (canSwitch() || next.off == __d.ctl.off)))) throw deny(); const l = logIt(rank, "slow" in patch ? "slow" : "chat", "chat", ""); __d.ctl = next; __d.log.push(l); window.dispatchEvent(new CustomEvent("wl-ctrl", {detail:{}})); },
       sendHome:async (u, n, rank) => { if (!(isO() || (canClose() && canActOn(u)))) throw deny(); const l = logIt(rank, "send home", u, n); __d.kicks[u] = Date.now(); __d.log.push(l); },
       top:async g => [{id:"u-zed", uid:"u-zed", u:"Zed", s:999999}, {id:"u-head", uid:"u-head", u:"Hed", s:500}],
       flagScore:async (row, g, rank) => { if (!(isO() || any())) throw deny(); const l = logIt(rank, "flag score " + g, row.uid, row.u); __d.flagged.push({g, u:row.u, s:row.s}); __d.log.push(l); },
       note:async (rank, what) => { __d.log.push(logIt(rank, what, __uid, "")); }, closeReport:async () => {} }});
   window.WLLive = Object.assign(window.WLLive || {}, {isAdmin:() => __uid == __d.owner}); })()`;
 const fresh = async uid => { await p.reload(); await W(6000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E('window.__uid = "' + uid + '"'); await E(STUB); await E(app + '.openStaff("chat")'); await W(1600); };
 const tabs = () => E('[...document.querySelectorAll(".wls-tab")].map(x => x.dataset.tab).join()'), tryIt = s => E('(async()=>{ try { await ' + s + '; return "ok"; } catch (e) { return e.code || e.message; } })()');
 const row = id => '[...document.querySelectorAll(".wls-row")].find(r => r.innerText.includes("' + id + '"))';
 // ---- Trial Helper ----
 await fresh('u-trial'); let r = await E('({s3:WLStaff._dbg().stage3, ext:!!WLStaff.ext, all:window.__chatAll})'); ok('the stage 3 file loads and the panel asks for hidden messages too', r.s3 && r.ext && r.all, r);
 r = await E('(()=>{ const z = ' + row('hello there') + '; return {mutes:[...z.querySelectorAll("[data-mute]")].map(x => x.dataset.mute), hide:!!z.querySelector("[data-hide]"), home:!!z.querySelector("[data-home]"), rm:!!z.querySelector("[data-rm]")}; })()');
 ok('Trial Helper: mute 10 minutes only, Hide, no Send home, no Remove', r.mutes.join() == '10' && r.hide && !r.home && !r.rm, r);
 r = await E('(()=>{ const z = ' + row('I am a head mod') + '; return {m:z.querySelectorAll("[data-mute]").length, hide:!!z.querySelector("[data-hide]")}; })()'); ok('Trial Helper: no buttons on a senior\'s message', r.m == 0 && !r.hide, r);
 r = await tryIt('WLCloud.staffX.mute("u-zed", "Zed", 60, "th")'); ok('the database (model) refuses a 1 hour mute from a Trial Helper', r == 'permission-denied', r);
 await E(row('hello there') + '.querySelector("[data-hide]").click()'); await W(300);
 r = await E('(()=>{ const z = ' + row('hello there') + '; return {hid:!!__d.hides.m1, mark:!!z.querySelector("[data-hidden]"), show:!!z.querySelector("[data-show]"), log:__d.log[__d.log.length - 1].what}; })()'); ok('Hide: the message is marked hidden, logged, and the helper who hid it can show it again', r.hid && r.mark && r.show && r.log == 'hide message', r);
 r = await tabs(); ok('Trial Helper tabs: Leaderboards yes, Chat controls no, Reports no', r.includes('boards') && !r.includes('chatctl') && !r.includes('reports'), r);
 await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "boards").click()'); await W(200); await E('document.querySelector("[data-load]").click()'); await W(400);
 r = await E('document.querySelectorAll("[data-flagscore]").length'); ok('Leaderboards: top rows load; a flag button only on players below the helper', r == 1, r);
 await E('document.querySelector("[data-flagscore]").click()'); await W(300); r = await E('__d.flagged[0]'); ok('Flag a score: sent with the game and the score', r && r.g == 'snake' && r.u == 'Zed' && r.s == 999999, r);
 r = await tryIt('WLCloud.staffX.sendHome("u-zed", "Zed", "th")'); ok('the model refuses Send home from a Trial Helper', r == 'permission-denied', r);
 r = await tryIt('WLCloud.staffX.setChatCtl({slow:true}, "th")'); ok('the model refuses slow mode from a Trial Helper', r == 'permission-denied', r);
 // ---- Helper: 1 hour ----
 await fresh('u-help'); r = await E('[...' + row('hello there') + '.querySelectorAll("[data-mute]")].map(x => x.dataset.mute).join()'); ok('Helper: mute 10 minutes or 1 hour', r == '10,60', r);
 // ---- Mod ----
 await fresh('u-mod'); r = await E('(()=>{ const z = ' + row('hello there') + '; return {mutes:[...z.querySelectorAll("[data-mute]")].length, home:!!z.querySelector("[data-home]"), rm:!!z.querySelector("[data-rm]")}; })()'); ok('Mod: all three mutes, Send home and Remove', r.mutes == 3 && r.home && r.rm, r);
 r = await E('(()=>{ const z = ' + row('owner here') + '; return z.querySelectorAll("[data-mute],[data-hide],[data-home],[data-rm]").length; })()'); ok('no staff action buttons on the owner\'s message', r == 0, r);
 r = await tryIt('WLCloud.staffX.hideMsg("m4", "owner1", "Boss", "mo")'); ok('the model refuses hiding the owner\'s message', r == 'permission-denied', r);
 await E(row('hello there') + '.querySelector("[data-home]").click()'); await W(300); r = await E('({k:!!__d.kicks["u-zed"], log:__d.log[__d.log.length - 1].what})'); ok('Send home: written with its log line', r.k && r.log == 'send home', r);
 r = await tryIt('WLCloud.staffX.sendHome("u-head", "Hed", "mo")'); ok('a Mod cannot send a Head Moderator home', r == 'permission-denied', r);
 await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "chatctl").click()'); await W(200); r = await E('({slow:!!document.querySelector("[data-slow]"), off:!!document.querySelector("[data-chatoff]")})'); ok('Mod: Chat controls has slow mode, no chat-off button', r.slow && !r.off, r);
 await E('document.querySelector("[data-slow]").click()'); await W(300); r = await E('({s:__d.ctl.slow, t:document.querySelector(".wls-card").innerText.includes("Slow mode is ON")})'); ok('slow mode turns on and the panel says so', r.s && r.t, r);
 r = await tryIt('WLCloud.staffX.setChatCtl({off:true}, "mo")'); ok('the model refuses chat off from a Mod', r == 'permission-denied', r);
 // ---- Head Moderator ----
 await fresh('u-head'); await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "chatctl").click()'); await W(200); await E('document.querySelector("[data-chatoff]").click()'); await W(300); r = await E('__d.ctl.off'); ok('Head Moderator: chat off for everyone', r === true, r);
 // ---- 28i: the new tasks ----
 await fresh('u-trial'); let t0 = await E(app + '.P.truffles || 0'); r = await E(app + '.P.gdata.staffT.th'); ok('checking in counts today as a day and pays the daily thank-you once', r && r.days.length == 1 && !!r.daily, r);
 await E('WLStaff._dbg().tab = "tasks"'); await W(200); r = await E('WLStaff.TASKS("th", true).map(t => t.k + ":" + t.need + (t.opt ? "*" : "")).join()'); ok('Trial Helper tasks: eight, small numbers, flagging is the bonus', r == 'read:1,days:2,mins:10,quiz:1,tabs:3,chat:1,boards:3,flags:1*', r);
 await E('[0,1,2,3,4].forEach(q => document.querySelector("[data-quiz=\'" + q + "-1\']").click())'); await W(100); await E('document.querySelector("[data-quizgo]").click()'); await W(200); r = await E('({m:document.querySelector("[data-quizmsg]").textContent, q:' + app + '.P.gdata.staffT.th.quiz})'); ok('quiz: wrong answers pay nothing and say which questions to look at', !r.q && /1, 2, 3, 4, 5/.test(r.m), r);
 t0 = await E(app + '.P.truffles || 0'); for (const q of [0, 1, 2, 3, 4]) { await E('document.querySelector("[data-quiz=\'' + q + '-0\']").click()'); await W(60); } await E('document.querySelector("[data-quizgo]").click()'); await W(300); r = await E('({q:' + app + '.P.gdata.staffT.th.quiz, d:' + app + '.P.truffles - ' + t0 + ', gone:!document.querySelector("[data-quizgo]")})'); ok('quiz: all five right pays 8 Truffles (was 150) once and the quiz goes away', r.q == 1 && r.d == 8 && r.gone, r);
 for (const t of ['chat', 'boards', 'me']) { await E('[...document.querySelectorAll(".wls-tab")].find(x => x.dataset.tab == "' + t + '").click()'); await W(150); } r = await E(app + '.P.gdata.staffT.th'); ok('the tour: three different tabs opened finishes it', r.tabs.length >= 3 && r.paid.tabs == 1, r.tabs);
 await E('WLStaff._bump("mins", 1); WLStaff._bump("mins", 1)'); r = await E(app + '.P.gdata.staffT.th.mins'); ok('minutes count through the clock hook (panel open or closed)', r == 2, r);
 await E('document.querySelector(".wls-ov").remove()');
 // ---- the player's side ----
 await p.reload(); await W(6000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.open("snake")'); await W(900); await E('localStorage.removeItem("wl-sendhome"); window.dispatchEvent(new CustomEvent("wl-sendhome", {detail:{at:Date.now() - 1000}}))'); await W(900);
 r = await E('({g:' + app + '.state.game, seen:!!localStorage.getItem("wl-sendhome")})'); ok('Send home on the player\'s side: the game closes and the send is marked handled', !r.g && r.seen, r);
 await E(app + '.open("snake")'); await W(600); await E('window.dispatchEvent(new CustomEvent("wl-sendhome", {detail:{at:Date.now() - 600000}}))'); await W(500); r = await E(app + '.state.game'); ok('an old send (10 minutes ago) does nothing', r == 'snake', r);
 { const real = errs.filter(x => !/Failed to load resource/.test(x)); ok('no page errors', real.length == 0, real.slice(0, 3)); }
 await fresh('u-mod'); await p.screenshot({path:'/tmp/staff-mod.png'});
 await b.close(); })();
