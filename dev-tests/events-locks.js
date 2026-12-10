// 27i: Events pane stage 1: locks with a message, hidden games, reopen time, spotlight, save-then-floor, the welcome card.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await W(300);
 ok('events-core loaded', await E('!!(Arcade.ev && Arcade.evKick && Arcade.blocks._ev)'));
 await E('window.dispatchEvent(new CustomEvent("wl-ctrl", {detail:{ev:{mAll:"old map", until:{stack:5}}, evj:JSON.stringify({mAll:"new text"})}}))'); ok('the saved text field (evj) wins over the old map and clears what it leaves out', await E('Arcade.ev.get().mAll == "new text" && !Arcade.ev.get().until.stack')); await E('window.dispatchEvent(new CustomEvent("wl-ctrl", {detail:{ev:{mAll:"old map"}}}))'); ok('an old map is still read when there is no evj', await E('Arcade.ev.get().mAll') == 'old map'); await E('Arcade.ev.set({})');
 ok('no welcome card for someone who has played', !(await E('!!document.querySelector(".wl-wel")')) && await E('WLWelcome.seen()'));
 // the pane (owner faked: there is no cloud in tests)
 await E('new Promise(r=>{ const s=document.createElement("script"); s.src="events-admin.js"; s.onload=r; document.head.appendChild(s); })');
 await E('window._ga = {toast:t=>{ window._t = t; }, owner:()=>true, games:[{id:"stack",title:"Timber Stack"},{id:"crossing",title:"Critter Crossing"},{id:"td",title:"Trailhead Defense"},{id:"rootout",title:"Root Out the Corruption"}]}; WLEvents.open(_ga)'); await W(300);
 ok('the pane opens with three tabs and STOP', await E('document.querySelectorAll(".wlev-tab").length == 3 && !!document.querySelector("#wlev-stop")'));
 ok('a non-owner cannot open it', await E('(()=>{ WLEvents.close(); WLEvents.open({..._ga, owner:()=>false}); const r = !document.querySelector(".wlev"); WLEvents.open(_ga); return r; })()'));
 await E('document.querySelector("#wlev-lockall").click()'); await W(300); ok('LOCK EVERY GAME locks all of them with no ticking (the four test games + Sugar Siege + The Wilds)', await E('Arcade.blocks.all().g.length') == 6 && await E('Arcade.blocks.game("td") && Arcade.blocks.game("sugar")')); await E('(()=>{ const r = document.querySelector(".wlev-row[data-id=td] select"); r.value = "o"; r.dispatchEvent(new Event("change")); })()'); await W(300); ok('then one game set to Open in the list opens just that one', !(await E('Arcade.blocks.game("td")')) && await E('Arcade.blocks.all().g.length') == 5); await E('document.querySelector("#wlev-openall").click()'); await W(300); ok('Open every game opens them all again', await E('Arcade.blocks.all().g.length') == 0);
 // lock with a message
 await E('(()=>{ const m = document.querySelector("#wlev-mall"); m.value = "Closed for the event, back at 10:30"; document.querySelector("#wlev-mall-save").click(); })()'); await W(200);
 await E('WLEvents._dbg.setState(["stack"], "l")'); await W(300);
 ok('locked game is blocked', await E('Arcade.blocks.game("stack") && Arcade.ev.locked("stack") && !Arcade.ev.hidden("stack")'));
 ok('offline save says so, and still applies here', /NOT SAVED ONLINE/.test(await E('window._t')), await E('window._t'));
 await E('WLEvents.close()'); await E(app + '.open("stack")'); await W(400);
 ok('opening it shows my message, game stays shut', !(await E(app + '.state.game')) && await E('document.body.innerText.toUpperCase().includes("CLOSED FOR THE EVENT, BACK AT 10:30")'));
 ok('30s (Q171): a big card with the message as typed and an OK button', await E('!!document.querySelector("#wl-lockcard .wl-lockok") && document.querySelector("#wl-lockcard .wl-lockmsg").textContent == "Closed for the event, back at 10:30"'));
 await p.screenshot({path:'/tmp/lockcard.png'}); await p.keyboard.press('Enter'); await W(200); ok('Enter (or OK) closes the card', !(await E('!!document.querySelector("#wl-lockcard")')));
 // 30s (Q187): new daily challenges never pick a hidden game
 { const r = await E('(()=>{ const G = [{id:"stack", title:"Timber Stack", target:100}, {id:"crossing", title:"Critter Crossing", target:100}]; const was = Arcade.ev.hidden; Arcade.ev.hidden = id => id == "stack"; const picks = []; for (let i = 0; i < 40; i++) { const c = WLP.ensureChal({chal:{d:{key:"x"}, w:{key:"x"}}, tickets:0}, G); [...c.chal.d.list, ...c.chal.w.list].forEach(x => x.g && picks.push(x.g)); } Arcade.ev.hidden = was; return picks; })()'); ok('new challenges never pick a hidden game', r.length > 0 && !r.includes('stack'), r.slice(0, 6)); }
 ok('LOCKED badge on its card', await E('[...document.querySelectorAll("span")].some(x => x.textContent == "LOCKED")'));
 // per-game message wins
 await E('(()=>{ const [b2, e2] = WLEvents._dbg.cur(); e2.m.stack = "Stack is resting"; Arcade.ev.set(e2); })()'); ok('a message for one game wins', await E('Arcade.ev.msg("stack")') == 'Stack is resting' && await E('Arcade.ev.msg("td")') == 'Closed for the event, back at 10:30');
 // hidden
 await E('WLEvents._dbg.setState(["crossing"], "h")'); await W(400);
 ok('hidden game is gone from the floor and the shelves', await E('!document.body.innerText.replace(/(Easy|Medium|Hard|Daily|Weekly)[^\\n]{0,4}Critter Crossing/g, "").includes("Critter Crossing") && ![...document.querySelectorAll("button[title]")].some(x => x.title.indexOf("Critter Crossing") == 0)'));
 await E('(()=>{ const a = ' + app + '; a.setState({fQ:"crossing"}); })()'); await W(400);
 ok('hidden game is not in search', await E('document.body.innerText.includes("RESULTS · 0 GAMES")')); await E(app + '.setState({fQ:""})'); await W(300);
 await E(app + '.open("crossing")'); await W(300); ok('a direct open of a hidden game is refused', !(await E(app + '.state.game')));
 let never = true; for (let i = 0; i < 40; i++) { await E('Math.random = (()=>{ let s = ' + (i + 1) + '; return () => (s = (s * 16807) % 2147483647) / 2147483647; })()'); await E(app + '.quickPlay()'); const g = await E(app + '.state.game'); if (g == 'stack' || g == 'crossing' || !g) never = false; await E(app + '.closeAll()'); } ok('Surprise me never picks a closed game (40 tries)', never);
 // reopen time
 await E('(()=>{ const [b2, e2] = WLEvents._dbg.cur(); e2.until.stack = Date.now() + 1500; Arcade.ev.set(e2); })()'); ok('still locked before its time', await E('Arcade.blocks.game("stack")')); await W(1800);
 ok('open again after its reopen time', !(await E('Arcade.blocks.game("stack")'))); await W(5200); ok('the badge goes without a reload', !(await E('[...document.querySelectorAll("span")].some(x => x.textContent == "LOCKED")')));
 ok('the reopen box reads a clock time as the next such time', await E('(()=>{ const t = WLEvents._dbg.atTime("10:30"), d = new Date(t); return t > Date.now() && t - Date.now() <= 864e5 && d.getHours() == 10 && d.getMinutes() == 30; })()'));
 // a player inside a game that gets locked
 await E(app + '.open("td")'); await W(1500); ok('td open', await E(app + '.state.game') == 'td');
 await E('window._sv = 0; (()=>{ const a = ' + app + ', f = a.saveGame.bind(a); a.saveGame = () => { window._sv++; return f(); }; })()');
 await E('WLEvents._dbg.setState(["td"], "l")'); await W(600);
 ok('the game saves first and a countdown card shows', await E('window._sv') >= 1 && await E('!!document.querySelector(".wl-evk") && document.querySelector(".wl-evk").innerText.includes("Your game is saved")'));
 ok('still in the game during the countdown', await E(app + '.state.game') == 'td'); await W(5600);
 ok('then back on the floor', !(await E(app + '.state.game')) && !(await E('!!document.querySelector(".wl-evk")')));
 // spotlight
 await E('(()=>{ const [b2, e2] = WLEvents._dbg.cur(); e2.spot = {ids:["rootout","td","stack"], title:"Tonight: three favourites", until:0, badge:true}; Arcade.ev.set(e2); })()'); await W(500);
 ok('spotlight row is first, with my title, without the locked game', await E('(()=>{ const r = document.querySelector(".wl-spot"); if (!r) return false; const t = [...r.querySelectorAll("button")].map(x => x.title.split(" · ")[0]); return r.innerText.includes("TONIGHT: THREE FAVOURITES") && t.join() == "Root Out the Corruption,Timber Stack" && !!(r.compareDocumentPosition([...document.querySelectorAll("button[title]")].find(x => x.title.indexOf("All the games · ") == 0)) & 4); })()'));
 ok('SPOTLIGHT badge on the card', await E('[...document.querySelectorAll("span")].some(x => x.textContent == "SPOTLIGHT")'));
 // reload keeps it
 await p.reload(); await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 ok('after a reload: lock, hidden and spotlight are still there', await E('Arcade.blocks.game("td") && Arcade.ev.hidden("crossing") && !!document.querySelector(".wl-spot")'));
 // stop everything
 await E('Arcade.blocks.set({...Arcade.blocks.all(), p:["chat", "road"]})');   // 30s (Q172): closed parts too
 await E('new Promise(r=>{ const s=document.createElement("script"); s.src="events-admin.js"; s.onload=r; document.head.appendChild(s); })'); await E('WLEvents.open({toast:()=>{}, owner:()=>true, games:[{id:"td",title:"Trailhead Defense"}]}); document.querySelector("#wlev-stop").click()'); await W(500);
 ok('STOP EVERYTHING opens all and clears the spotlight', await E('!Arcade.blocks.all().p.length && !Arcade.blocks.all().g.length && !Arcade.ev.spot() && !Arcade.ev.get().mAll && !document.querySelector(".wl-spot")'));
 ok('Escape closes the pane', await (async()=>{ await p.keyboard.press('Escape'); await W(200); return !(await E('!!document.querySelector(".wlev")')); })());
 // welcome card for a brand new player
 const n = await L.start({ctx:{viewport:{width:390,height:780}}, save:{econV:5, achV:2, founderChk:1}}); await n.p.waitForTimeout(4500);
 ok('a brand-new player gets the welcome card alone, not the list of updates', await n.p.evaluate('!document.querySelector(".wlq-ov") && getComputedStyle(document.querySelector(".wl-wel")).fontFamily.includes("Uncut")'));
 ok('a new player sees the welcome card (phone size)', await n.p.evaluate('!!document.querySelector(".wl-wel") && document.querySelector(".wl-wel").innerText.includes("1. Play games to earn tickets")'));
 ok('it fits a phone', await n.p.evaluate('(()=>{ const r = document.querySelector(".wl-wel > div").getBoundingClientRect(); return r.width <= 390 && r.height <= 780; })()'));
 await n.p.evaluate('document.querySelector(".wl-wel-go").click()'); await n.p.reload(); await n.p.waitForTimeout(5500); ok('closed once, never again', !(await n.p.evaluate('!!document.querySelector(".wl-wel")'))); await n.b.close();
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
