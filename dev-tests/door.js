// 28x: THE DOOR (browser side, cloud stubbed): off by default, closed for guests and players who are not accepted, the form, the waits,
// nothing saved while shut, open for members / staff / everyone-for-an-hour, the device copy at reload, the owner's panel, the staff application.
const L = require('./lib.js');
(async()=>{ const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const STUB = `(()=>{ window.__sent = []; window.__gates = []; window.__dec = []; window.__adm = []; window.__rm = [];
   const d = {gate:() => window.__g || {}, known:() => true, me:() => '', member:() => () => {}, myApp:() => () => {}, list:() => () => {}, members:() => () => {},
     apply:async (kind, n, a, t) => { window.__sent.push({kind, n, a, t}); }, setGate:async g => { window.__gates.push(g); window.__g = g; window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{gate:g, staff:window.__staff || {}}})); },
     decide:async (k, uid, yes, n) => { window.__dec.push([k, uid, yes]); }, admit:async (uid, n) => { window.__adm.push([uid, n]); }, remove:async uid => { window.__rm.push(uid); }, probe:async () => { if (window.__noRules) throw new Error('permission-denied'); return true; }};
   window.WLCloud = Object.assign(window.WLCloud || {}, {door:d, staff:() => window.__staff || {}, uidOfName:async n => n == 'Ada' ? 'u-ada' : ''}); })()`;
 const ctrl = (g, staff) => `window.__g = ${JSON.stringify(g)}; window.__staff = ${JSON.stringify(staff || {})}; window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{gate:window.__g, staff:window.__staff}}))`;
 const {b, p, errs, app} = await L.start({ctx:{viewport:{width:390, height:800}, hasTouch:true}, save:{tickets:500, earned:1e6}});
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), shown = () => E('!!document.querySelector(".wl-door")'), txt = () => E('(document.querySelector(".wl-door") || {}).innerText || ""');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(STUB);
 // 1. ships off
 await W(1200); ok('the door ships OFF: no door, nothing changes', !(await shown()) && await E('!WLDoor.shut()'));
 const saveKey = await E(app + '.profKey()'), saved = () => E('JSON.parse(localStorage.getItem(' + JSON.stringify(saveKey) + ') || "{}").tickets');
 await E(app + '.setP({tickets:777}); ' + app + '.persist(true)'); ok('door off: progress saves as always', (await saved()) == 777);
 // 2. on, guest
 await E(ctrl({on:true})); await E('WLDoor._dbg.setAuth("", undefined, undefined)'); await W(1300);
 ok('30y: a guest sees a big YOU ARE BLOCKED BY THE DOOR banner, step 1 of 3', await E('document.querySelector("[data-door-banner=guest]") && /BLOCKED BY THE DOOR/.test(document.querySelector("[data-door-banner]").innerText) && document.querySelector("[data-door-steps]").dataset.doorSteps == "0"'));
 await p.screenshot({path:'/tmp/door-guest.png'});
 let t = await txt(); ok('door on, a guest: the closed door, with Log in and Make an account', (await shown()) && /Members only right now/.test(t) && /Log in/.test(t) && /Make an account/.test(t), t.slice(0, 200));
 await E(app + '.setP({tickets:999}); ' + app + '.persist(true)'); ok('nothing is saved while the door keeps you out (the old save is untouched)', (await saved()) == 777, await saved());
 await p.keyboard.press('Escape'); await p.keyboard.press('y'); await W(300); ok('Escape and other keys do nothing behind the door', await shown());
 const r0 = await E('(()=>{ const r = document.querySelector(".wl-door").getBoundingClientRect(); return [r.width, document.documentElement.scrollWidth]; })()'); ok('fits a phone, no sideways scrolling', r0[1] <= 390, r0);
 await E('[...document.querySelectorAll(".wl-door button")].find(x => x.textContent == "Log in").click()'); await W(500);
 ok('Log in opens the sign-in panel and the door steps aside for it', (await E(app + '.state.authOpen')) === true && !(await shown())); await E(app + '.setState({authOpen:false})'); await W(1200);
 // 3. signed in, not accepted: the form
 await E('WLDoor._dbg.setAuth("u-zed", null, null)'); await W(1200); t = await txt(); ok('signed in, not accepted: the application form', /Send a short application/.test(t) && (await E('document.querySelectorAll("[data-door-a]").length')) == 7, t.slice(0, 160));
 await E('document.querySelector("[data-door-send]").click()'); await W(200); ok('sending with questions unanswered is stopped', /Answer every question/.test(await E('document.querySelector("[data-door-err]").textContent')) && (await E('__sent.length')) == 0);
 for (const a of ['w:s', 'h:f', 'r:y']) await E('document.querySelector("[data-door-a=\'' + a + '\']").click()');
 await E('(()=>{ const i = document.querySelector("[data-door-text]"); i.value = "see www.mysite.com"; i.dispatchEvent(new Event("input")); })()'); await W(100);
 ok('a link in the typed line is caught before sending', /Leave out links/.test(await E('document.querySelector("[data-door-err]").textContent')));
 await E('document.querySelector("[data-door-send]").click()'); await W(200); ok('... and not sent', (await E('__sent.length')) == 0);
 await E('(()=>{ const i = document.querySelector("[data-door-text]"); i.value = "I love the fishing game"; i.dispatchEvent(new Event("input")); })()');
 ok('30w: the form asks "What\'s your name?" (the leaderboard name, not the real name) first', await E('/What.s your name\\?/.test(document.querySelector("[data-door-name]").innerText) && /Not your real name/.test(document.querySelector("[data-door-name]").innerText) && !!document.querySelector("[data-door-uname]")'));
 await E('document.querySelector("[data-door-send]").click()'); await W(200); ok('30w: without a name it is not sent', /Save your name first/.test(await E('document.querySelector("[data-door-err]").textContent')) && (await E('__sent.length')) == 0);
 await E('(()=>{ window.__claims = []; window.WLCloud = Object.assign(window.WLCloud || {}, {claimUsername:async (n, uid, old) => { __claims.push([n, uid]); }, top:() => Promise.resolve([]), postScore:() => Promise.resolve(), setTix:() => Promise.resolve()}); ' + app + '.cloudUid = "u-zed"; ' + app + '.setState({cloud:true}); })()');
 await E('(()=>{ const i = document.querySelector("[data-door-uname]"); i.value = "Zedster"; })()'); await E('document.querySelector("[data-door-uname-save]").click()'); await W(800);
 ok('31d BUG FIX: the name can be saved right on the door (it used to fail)', await E(app + '.P.username') == 'Zedster' && (await E('__claims.length')) == 1 && /Zedster/.test(await E('document.querySelector("[data-door-name]").innerText')), await E('[' + app + '.P.username, document.querySelector("[data-door-name]").innerText]'));
 await E(app + '.setState({cloud:false}); ' + app + '.cloudUid = null'); await E('document.querySelector("[data-door-send]").click()'); await W(300);
 let s = await E('__sent[0]'); ok('sent: the answers as short codes and the typed line', s && s.kind == 'join' && s.a == 'w:s,h:f,r:y' && s.t == 'I love the fishing game', s);
 await E('WLDoor._dbg.setAuth("u-zed", null, {st:"wait", at:Date.now()})'); await W(1200); ok('after sending: "Your application is in"', /application is in/.test(await txt()));
 ok('30y: the banner says step 3 of 3, waiting for the owner', await E('!!document.querySelector("[data-door-banner=sent]") && document.querySelector("[data-door-steps]").dataset.doorSteps == "2"'));
 await E('WLDoor._dbg.setAuth("u-zed", null, {st:"wait", at:Date.now()}, {st:"wait", at:Date.now()})'); await W(1200); ok('30y: a waiting staff application is named on the door too', await E('!!document.querySelector("[data-door-staffnote]")')); await p.screenshot({path:'/tmp/door-sent.png'});
 await E('WLDoor._dbg.setAuth("u-zed", null, {st:"no", at:Date.now() - 60e3})'); await W(1200); t = await txt(); ok('not accepted: a 4-minute wait before applying again', /not accepted this time/.test(t) && /apply again in [34]:[0-9][0-9]/.test(t), t.slice(0, 200));
 await E('WLDoor._dbg.setAuth("u-zed", null, {st:"no", at:Date.now() - 6*60e3})'); await W(1200); ok('after 5 minutes the form is back', /not accepted\. You can send a new one/.test(await txt()));
 // 4. accepted, staff, owner, everyone
 await E('WLDoor._dbg.setAuth("u-zed", {ok:true}, {st:"yes", at:Date.now()})'); await W(1200); ok('accepted: the door opens by itself', !(await shown()) && await E('!WLDoor.shut()'));
 await E(app + '.setP({tickets:1234}); ' + app + '.persist(true)'); ok('accepted: saving works again', (await saved()) == 1234);
 await E('WLDoor._dbg.setAuth("u-st", null, null)'); await E(ctrl({on:true}, {'u-st':{r:'th', n:'Tri'}})); await W(1200); ok('31k: staff who are not accepted members are kept out too', await shown());
 await E('WLDoor._dbg.setAuth("u-bob", null, null)'); await E(ctrl({on:true, all:true, until:Date.now() + 3600e3})); await W(1200); ok('open to everyone for an hour: everyone gets in', !(await shown()));
 await E(ctrl({on:true, all:true, until:Date.now() - 1000})); await W(1200); ok('when that hour is over the door is back', await shown());
 // 5. the device copy at reload: an accepted player is not stopped while the database answers; a player who is not accepted sees the door at once
 await E(ctrl({on:true})); await E('WLDoor._dbg.setAuth("u-zed", {ok:true}, null)'); await W(1200);
 await p.reload(); await W(700); ok('reload, accepted on this device: no door while the database answers', !(await shown()), await E('localStorage.getItem("wl-door")'));
 await E('localStorage.setItem("wl-door", JSON.stringify({gate:{on:true}, u:"u-new", m:{}}))'); await p.reload(); await W(700); ok('reload, not accepted: the door is there at once', await shown());
 // 6. the owner's panel
 await E(STUB); await E('WLDoor._dbg.setAuth("u-owner", null, null)'); await E('document.querySelectorAll(".wl-door").forEach(e => e.remove())');
 await E(ctrl({on:false})); await E('window.__noRules = true; WLLive.isAdmin = () => true'); await W(400); await E('WLDoor.openAdmin()'); await W(400);
 t = await E('document.body.innerText'); ok('owner panel: says the rules are not live yet and will not switch on', /rules are not live yet/.test(t) && /The door is OFF/.test(t));
 await E('document.querySelector("[data-door-on]").click()'); await W(200); ok('... the switch does nothing', (await E('__gates.length')) == 0);
 await E('WLDoor._dbg.setRules(true)'); await E('document.querySelector("[data-door-on]").click()'); await W(200); ok('rules live: the first tap only asks', (await E('__gates.length')) == 0 && /Tap again/.test(await E('document.body.innerText')));
 await E('document.querySelector("[data-door-on]").click()'); await W(300); ok('the second tap closes the door', JSON.stringify(await E('__gates[0]')) == JSON.stringify({on:true, all:false, until:0}));
 await W(300); await E('document.querySelector("[data-door-open=\'60\']").click()'); await W(300); s = await E('__gates[1]'); ok('open to everyone for 1 hour', s.on && s.all && Math.abs(s.until - Date.now() - 3600e3) < 10e3, s);
 await E('WLDoor._dbg.setRules(true); WLDoor._dbg.setRows([{id:"u-zed", n:"Zed", a:"w:s,h:f,r:y", t:"I love the fishing game", at:Date.now() - 120e3, st:"wait"}, {id:"u-old", n:"Old", a:"w:o", t:"", at:Date.now() - 9e6, st:"no"}], [{id:"u-amy", n:"Amy", a:"j:b,w:a,p:y", t:"I am kind", at:Date.now(), st:"wait"}], [{id:"u-ada", n:"Ada", at:Date.now()}])');
 t = await E('document.querySelector("[data-door-row=\'u-zed\']").innerText'); ok('an application reads in words, with the typed line', /Zed/.test(t) && /Which one are you: A Wilderland student/.test(t) && /I agree/.test(t) && /I love the fishing game/.test(t), t);
 await E('document.querySelector("[data-door-yes=\'u-zed\']").click()'); await W(300); ok('Accept', JSON.stringify(await E('__dec[0]')) == '["join","u-zed",true]');
 await E('document.querySelector("[data-door-tab=\'staff\']").click()'); await W(200); t = await E('document.querySelector("[data-door-row=\'u-amy\']").innerText'); ok('staff applications read in words', /What would you like to do: Both/.test(t) && /I promise/.test(t), t);
 await E('document.querySelector("[data-door-tab=\'mem\']").click()'); await W(200); await E('(()=>{ const i = document.querySelector("[data-door-name]"); i.value = "Ada"; })()'); await E('document.querySelector("[data-door-admit]").click()'); await W(400);
 ok('let a player in by username', JSON.stringify(await E('__adm[0]')) == '["u-ada","Ada"]');
 await p.keyboard.press('Escape'); await W(200); ok('Escape closes the owner panel', !(await E('[...document.querySelectorAll("div")].some(d => d.textContent == "The door: who gets in")')));
 // 7. a player's staff application
 await E('WLLive.isAdmin = () => false; WLDoor._dbg.setAuth("u-amy", {ok:true}, null, null)'); await E(ctrl({on:false})); await E('WLDoor.openStaffApp()'); await W(300);
 for (const a of ['j:b', 'w:e', 'p:y']) await E('document.querySelector("[data-door-a=\'' + a + '\']").click()'); await E('document.querySelector("[data-door-send]").click()'); await W(300);
 s = await E('__sent[__sent.length - 1]'); ok('a staff application is sent', s && s.kind == 'staff' && s.a == 'j:b,w:e,p:y', s);
 await E('WLDoor._dbg.setAuth("u-amy", {ok:true}, null, {st:"wait", at:Date.now()})'); await W(300); ok('... and then says it is with the owner', /application is in/.test(await E('document.body.innerText')));
 await p.keyboard.press('Escape');
 // 8. the menu
 const menu = async () => { await E(app + '.setState({menuOpen:true})'); await W(400); const t2 = await E('document.body.innerText'); await E(app + '.setState({menuOpen:false})'); return t2; };
 t = await menu(); ok('menu: a signed-in player sees "Apply to be staff"', /Apply to be staff/.test(t) && !/The door: who gets in/.test(t));
 await E('WLLive.isAdmin = () => true'); t = await menu(); ok('menu: the owner sees "The door: who gets in"', /The door: who gets in/.test(t));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
