// 29t + 30q: the Hidden Tree (whimsy.js). Invisible below 50 achievements; 1 Secret Seed per 50; 18 powers (30q: Pointer, Pointer Tricks). Nothing gives currency.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:300, rbPopOff:true}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', clean = () => E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const toasts = []; await p.exposeFunction('__t', s => toasts.push(s)); await E('(()=>{ const a = ' + app + ', o = a.toast.bind(a); a.toast = (s, f) => { window.__t(String(s)); return o(s, f); }; })()');
 const openTab = async () => { await clean(); await E(app + '.setState({admin:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900); await clean(); };
 const ach = n => E('WLU.achCount = () => ' + n);   // achievements are rebuilt from stats, so the count is replaced for the test
 await ach(40); await openTab();
 ok('below 50 achievements: no Hidden Tree button, no seeds', await E('!document.querySelector(".wlu-open-secret") && WLU.seeds(' + P + ') == 0 && WLU.TREES.secret.hidden(' + P + ')'));
 ok('nothing on the page or in What\'s New names it', await E('!/Hidden Tree|Secret Seed|Hollow|Star Catcher/.test(document.body.innerText) && !/Hidden Tree|Secret Seed/.test(JSON.stringify(window.WLQ && window.WLQ.WN || ""))'));
 await E(app + '.closeAll && ' + app + '.closeAll()'); await ach(250); await W(3200);
 ok('at 50+ achievements a quiet toast, once', toasts.filter(t => /SOMETHING NEW GREW IN THE PRESTIGE TAB/.test(t)).length == 1 && await E(P + '.sSeen == 1'), toasts);
 await openTab(); ok('250 achievements: 5 Secret Seeds and the button appears', await E('WLU.seeds(' + P + ') == 5 && !!document.querySelector(".wlu-open-secret")'));
 await p.locator('.wlu-open-secret').click(); await W(500); await clean();
 ok('the Hidden Tree opens with 5 Secret Seeds to spend', await E('/5 Secret Seeds to spend/.test(document.querySelector(".wlu-free").textContent)'));
 await p.mouse.click(...Object.values(await E('WLU._dbg.pos("s_trail")'))); await W(250); let t = await E('document.querySelector(".wlu-buy").textContent'); await p.locator('.wlu-buy').click(); await W(300);
 ok('Comet Trail bought with a real tap', t == 'Buy for 1 Secret Seed' && await E(P + '.stree.s_trail === true && ' + P + '.sSpent == 1'), t);
 await p.keyboard.press('Escape'); await W(200); await p.mouse.move(100, 100); await p.mouse.move(400, 300, {steps:12}); await W(50); ok('moving the pointer leaves sparks', await E('WLU._whimsy.parts() > 3 && WLU._whimsy.overlay()'));
 // every power at once (set directly)
 await E(app + '.setP({stree:{s_trail:true, s_ripple:true, s_walker:true, s_tint:true, s_weather:true, s_song:true, s_room:true, s_stars:true, s_well:true, s_squeak:true, s_flip:true, s_fish:true, s_cursor:true, s_halo:true, s_shadow:true, s_bubbles:true, s_confetti:true, s_chalk:true, s_glow:true}, sSpent:19, sOn:{tint:"night", weather:"leaves"}})'); await W(1400);
 ok('Dusk and Night tints the screen (night)', await E('!!document.querySelector(".wlw-tint") && /130/.test(document.querySelector(".wlw-tint").style.background)'));
 await p.mouse.click(300, 650); await W(1500); ok('the walker, the weather and the ripples run without errors', await E('WLU._whimsy.parts() > 0'));
 // 30q Pointer powers
 ok('Star Pointer swaps the pointer for a drawn star', /cursor: url\(data:image/.test(await E('WLU._whimsy.cursor()')));
 await p.mouse.move(200, 200); await p.mouse.move(600, 400, {steps:20}); await W(400); let c2 = await E('WLU._whimsy.cur()');
 ok('the Shadow Friend follows the pointer, a little behind', c2.x == 600 && c2.sx > 200 && c2.sx < 600, c2);
 ok('the Chalk Line draws while moving', await E('WLU._whimsy.chalk()') > 5);
 const pc = await E('WLU._whimsy.parts()'); await p.mouse.click(500, 300); ok('Confetti Clicks throws confetti', await E('WLU._whimsy.parts()') >= pc + 8);
 await p.screenshot({path:'/tmp/secret-pointer.png'});
 // 31c bug: only the height changes (full screen): the effects canvas must follow, or effects drift off the pointer and smear
 await p.setViewportSize({width:1366, height:600}); await W(300); await p.setViewportSize({width:1366, height:768}); await W(400);
 let cs = await E('(()=>{ const c = document.querySelector(".wlw-cv"), d = Math.min(2, devicePixelRatio || 1); return {h:c.height, want:Math.round(innerHeight*d), css:c.getBoundingClientRect().height, ih:innerHeight}; })()');
 ok('31c: the effects canvas matches the window after a height-only change (no offset)', cs.h == cs.want && Math.abs(cs.css - cs.ih) < 1, cs);
 await p.mouse.move(700, 700); await W(300); await p.mouse.move(300, 200); await W(400);
 cs = await E('(()=>{ const c = document.querySelector(".wlw-cv"), d = Math.min(2, devicePixelRatio || 1), g = c.getContext("2d"), px = (x, y) => g.getImageData(Math.round(x*d), Math.round(y*d), 1, 1).data[3]; return {at:px(300, 200), old:px(700, 700)}; })()');
 ok('31c: the halo is on the pointer and leaves no smear where the pointer was', cs.at > 0 && cs.old == 0, cs);
 await p.screenshot({path:'/tmp/secret-powers.png'});
 await openTab(); await p.locator('.wlu-open-secret').click(); await W(500); await clean();
 await E('WLU._dbg.sel("s_tint")'); await W(200); await p.locator('.wlu-acts button', {hasText:'Dusk'}).click(); await W(1300); ok('switching to Dusk works', await E(P + '.sOn.tint == "dusk" && /240/.test(document.querySelector(".wlw-tint").style.background)'));
 await E('WLU._dbg.sel("s_cursor")'); await W(200); await p.locator('.wlu-acts button', {hasText:'Paw'}).click(); await W(1300); ok('the pointer can be a paw', await E(P + '.sOn.cursor == "paw"'));
 ok('31f: 20 pointer shapes to pick, Comet among them', (await E('WLU._whimsy.curNames().length')) == 20 && (await E('document.querySelectorAll(".wlu-acts button").length')) >= 21 && !!(await p.locator('.wlu-acts button', {hasText:'Comet'}).count()));
 await p.locator('.wlu-acts button', {hasText:'Comet'}).click(); await W(1300); await p.keyboard.press('Escape'); await W(300); await p.mouse.move(200, 300); await p.mouse.move(700, 450, {steps:25}); await W(60);
 const ct = await E('({css:WLU._whimsy.cursor(), tail:WLU._whimsy.tail()})'); ok('31f: the Comet pointer points with its head and leaves a glowing tail', /\) 7 7, auto/.test(ct.css) && ct.tail > 5, {tail:ct.tail});
 await p.screenshot({path:'/tmp/comet.png'}); await openTab(); await p.locator('.wlu-open-secret').click(); await W(500); await clean();
 await E('WLU._dbg.sel("s_trail")'); await W(200); await p.locator('.wlw-tog').click(); await W(200); ok('a power can be switched off', await E(P + '.sOn.s_trail === false'));
 await E('WLU._dbg.sel("s_room")'); await W(200); await p.locator('.wlw-act').click(); await W(500); ok('The Hollow opens', await E('!!document.querySelector(".wlw-place") && !document.querySelector(".wlu-ov")'));
 await p.screenshot({path:'/tmp/secret-hollow.png'}); await p.keyboard.press('Escape'); await W(200); ok('Escape leaves the Hollow and the shop is still there', await E('!document.querySelector(".wlw-place") && ' + app + '.state.prizesOpen'));
 await E('WLU._whimsy.catcher(WLU.api)'); await W(300); const m0 = await E('JSON.stringify(' + app + '.state.musicOn) + ":" + !!' + app + '.state.chatOpen'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('m'); await p.keyboard.press('t'); await W(300);
 ok('Star Catcher opens and keeps the arcade keys (M, T) from firing', await E('!!document.querySelector(".wlw-place")') && m0 == await E('JSON.stringify(' + app + '.state.musicOn) + ":" + !!' + app + '.state.chatOpen'));
 await p.screenshot({path:'/tmp/secret-catcher.png'}); await p.keyboard.press('Escape'); await W(200);
 await E('WLU._whimsy.flip()'); await W(400); ok('Topsy-Turvy turns the page', await E('document.documentElement.style.transform') == 'rotate(180deg)'); await W(3000); ok('and turns it back', await E('document.documentElement.style.transform') == '');
 await W(1200); await p.reload(); await W(5000); await ach(250); ok('after a reload the powers are kept', await E(P + '.stree.s_fish === true && ' + P + '.sOn.tint == "dusk"'));
 const gl = await E('(()=>{ const rows = []; window.WLCloud = Object.assign(window.WLCloud || {}, {postScore:(g, r) => { rows.push(r); return Promise.resolve(); }, setTix:() => Promise.resolve()}); ' + app + '.cloudUid = "u1"; ' + app + '.setState({cloud:true}); ' + app + '.P.username = "Phoenix"; ' + app + '.addScore("snake", 77); return rows[0] || null; })()');
 ok('Glowing Name puts a glow mark on game leaderboard rows', gl && gl.gl === 1, gl);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
