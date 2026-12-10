// 30r: Event Helper + Trial Admin, Jr. Admin, Admin, Sr. Admin (between Head Moderator and Manager); staff never flag or act on their own
// chat messages (only delete them, which counts for nothing); a rank pill next to staff names in chat. The cloud is stubbed (the rules diff is in HANDOFF 30r).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:390,height:800}, hasTouch:true}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ window.__uid = "u-ta"; window.__d = {staff:{"u-ta":{r:"ta", n:"Tia"}, "u-eh":{r:"eh", n:"Evy"}, "u-hm":{r:"hm", n:"Hed"}, "u-ha":{r:"ha", n:"Hal"}}, own:[], log:[], reports:[]};
   const CH = [{id:"m1", u:"Zed", uid:"u-zed", t:"hello there"}, {id:"m2", u:"Tia", uid:"u-ta", t:"my own message"}, {id:"m3", u:"Hal", uid:"u-ha", t:"head admin here"}]; let cb = null;
   window.WLCloud = Object.assign(window.WLCloud || {}, {staff:() => __d.staff, staffLog:() => [], myUid:() => __uid, ownerUid:() => "owner1", setStaff:async () => {}, report:async r => { __d.reports.push(r); },
     chatListen:(f) => { cb = f; f(CH.filter(m => !__d.own.includes(m.id))); return () => {}; },
     staffX:{probe:async () => true, probe3:async () => true, mutes:f => { f([]); return () => {}; }, reports:f => { f([]); return () => {}; }, flags:f => { f([]); return () => {}; }, log:f => { f([]); return () => {}; },
       removeOwnMsg:async id => { __d.own.push(id); cb && cb(CH.filter(m => !__d.own.includes(m.id))); }, removeMsg:async (id) => { __d.log.push("remove " + id); }, hideMsg:async () => {}, mute:async () => {}}}); })()`);
 await E(app + '.openStaff("chat")'); await W(1500);
 let r = await E('WLStaff.RANKS.map(x => x[0]).join()');
 ok('the ladder: Event Helper first, then helpers, mods, Trial Admin, Jr. Admin, Admin, Sr. Admin, Head Admin, Manager', r == 'eh,th,jh,he,sh,hh,tm,jm,mo,sm,hm,ta,ja,ad,sa,ha,mg', r);
 r = await E('(()=>{ const P = WLStaff.PERMS3; return {eh:P("eh"), ta:P("ta"), sa:P("sa")}; })()');
 ok('Event Helper: flag, hide and a 10-minute mute only', r.eh.flag && r.eh.hide && r.eh.muteMax == 10 && !r.eh.removeMessage && !r.eh.readReports, r.eh);
 ok('Trial Admin and Sr. Admin: everything a Head Moderator has, not Events', r.ta.removeMessage && r.ta.readReports && r.ta.chatSwitch && r.ta.muteMax == 1440 && !r.ta.events && r.sa.chatSwitch, {ta:r.ta});
 ok('a Trial Admin can act on a Head Moderator, not on a Head Admin', await E('WLStaff.canActOn("u-hm") && !WLStaff.canActOn("u-ha")'));
 r = await E('[...document.querySelectorAll(".wls-row")].filter(x => /my own message|hello there/.test(x.textContent)).map(x => ({own:/my own message/.test(x.textContent), flag:[...x.querySelectorAll("button")].some(b => b.textContent == "Spam"), mute:!!x.querySelector("[data-mute]"), hide:!!x.querySelector("[data-hide]"), rm:!!x.querySelector("[data-rm]"), del:!!x.querySelector("[data-rmown]")}))');
 const own = r.find(x => x.own), other = r.find(x => !x.own);
 ok('on your OWN message: no flag, no mute, no hide, no remove, only Delete my message', own && !own.flag && !own.mute && !own.hide && !own.rm && own.del, own);
 ok('on another player\'s message the normal buttons are there', other && other.flag && other.mute && other.rm && !other.del, other);
 await E('document.querySelector("[data-rmown]").click()'); await W(600);
 r = await E('({own:__d.own, log:__d.log, reports:__d.reports.length})'); ok('deleting your own message removes it, with no staff log line and nothing counted', r.own.join() == 'm2' && !r.log.length && !r.reports, r);
 await E('WLStaff.close && WLStaff.close()'); await W(300);
 // the public chat: a rank pill next to staff names
 await E(app + '.setState({chatOpen:true, chatMsgs:[{id:"a1", u:"Hal", uid:"u-ha", t:"hi all", at:Date.now()}, {id:"a2", u:"Zed", uid:"u-zed", t:"hey", at:Date.now()}, {id:"a3", u:"Evy", uid:"u-eh", t:"event time", at:Date.now()}]})'); await W(500);
 r = await E('[...document.querySelectorAll(".wl-rankpill")].map(x => x.textContent)'); ok('chat shows the rank next to staff names, and nothing next to players', r.join() == 'Head Admin,Event Helper', r);
 await p.screenshot({path:'/tmp/staff-chat-pill.png'});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
