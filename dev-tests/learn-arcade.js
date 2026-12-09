// Learn Arcade + Monty's Mountains (26c): code + lockout, no-repeat deck, lecture cannot be skipped, save/reload.
const L = require('./lib.js'); const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => { const {b, p, errs, app} = await L.start({}); const w = ms => p.waitForTimeout(ms), ev = s => p.evaluate(s);
  const tix0 = await ev(app + '.P.tickets'); console.log('tickets at start', tix0);
  await ev(app + '.openLearn()'); await w(1500); ok(await ev('!!window.WLLearn && WLLearn.isOpen()'), 'Learn Arcade opens');
  ok(await ev('!!document.querySelector(".wll-set")'), 'no code yet: the set-code button shows');
  // with no code, leaving is free
  await ev('document.querySelector(".wll-leave").click()'); await w(400); ok(await ev('!WLLearn.isOpen()'), 'no code set: leave works straight away');
  await ev(app + '.openLearn()'); await w(600);
  // set a code: a weak one is refused
  const type = async c => { for (const d of c) await ev('WLLearn._press("' + d + '")'); await ev('WLLearn._press("ok")'); await w(700); };
  await ev('document.querySelector(".wll-set").click()'); await w(300); await type('1111'); await type('1111'); await w(1400); ok(await ev('!localStorage.getItem("wl-arcade-parent")'), 'weak code 1111 refused');
  await type('4827'); await type('4827'); await w(600); ok(await ev('!!JSON.parse(localStorage.getItem("wl-arcade-parent")||"{}").hash'), 'code saved as a hash'); ok(await ev('!localStorage.getItem("wl-arcade-parent").includes("4827")'), 'the code itself is not stored');
  ok(await ev('WLLearn._dbg().view') == 'lobby', 'back in the lobby');
  // arcade keys do nothing inside; Escape does not leave
  for (const k of ['Escape', 'KeyY', 'KeyM', 'KeyP', 'F9']) await p.keyboard.press(k); await w(400); ok(await ev('WLLearn.isOpen()'), 'Escape and arcade keys do not leave'); ok(await ev('!' + app + '.state.game && !' + app + '.state.menuOpen'), 'arcade keys did nothing behind it');
  // wrong codes, then lockout
  await ev('document.querySelector(".wll-leave").click()'); await w(300); for (let i = 0; i < 4; i++) await type('9' + i + '31'); ok(await ev('WLLearn.isOpen() && WLLearn._dbg().lockLeft()') == 0, '4 wrong codes: still in, not locked');
  await type('9531'); ok(await ev('WLLearn._dbg().lockLeft()') > 50, '5th wrong code locks for 60 s'); await type('4827'); ok(await ev('WLLearn.isOpen()'), 'right code during the lock does nothing');
  // reload: still inside, still locked
  await p.reload(); await w(7000); ok(await ev('!!window.WLLearn && WLLearn.isOpen()'), 'reload: still in the Learn Arcade'); ok(await ev('WLLearn._dbg().lockLeft()') > 30, 'reload: lock still counting');
  // ---- Monty's Mountains ----
  await ev('document.querySelector(".wll-play").click()'); await w(2500); ok(await ev('!!document.querySelector("#wl-monty")'), "Monty's Mountains opens");
  const d = 'WLMonty._dbg()';
  // deck: every fact of a material once before any repeat, and never two the same in a row
  ok(await ev('(()=>{ const F = WLMontyFacts, n = F.LIST.filter(f=>f.m=="granite").length; if (n < 2) return false; const deck = {}, seen = []; for (let i=0;i<n;i++) seen.push(F.next(deck, "granite").id); return new Set(seen).size == n && F.next(deck, "granite") === null && F.next(deck, "granite") === null; })()'), 'deck: every fact of a material once, then never again');
  ok(await ev('(()=>{ const F = WLMontyFacts, deck = {}; const a = F.next(deck, "summit"); return !!a && F.next(deck, "summit") === null; })()'), 'deck: a one-fact material is taught once, not repeated');
  // lecture: pick up, then try everything to skip it
  await ev('(()=>{ const D = ' + d + '; const o = D.L.led.find(o=>o.mat=="wood"); D.P.x = o.x + o.w/2; D.P.y = o.y; D.P.on = o; D.P.vy = 0; D.P.air = 100; })()'); await w(300); await p.keyboard.press('KeyE'); await w(300);
  ok(await ev(d + '.st') == 'lecture', 'pick up opens the lecture'); const tot = await ev(d + '.lec.total'); ok(tot == 3, 'lecture lasts 3 s: ' + tot.toFixed(1) + ' s');
  for (const k of ['KeyE', 'Enter', 'Space', 'Escape', 'KeyN', 'ArrowRight']) await p.keyboard.press(k); const box = await p.locator('#wl-monty').boundingBox(); for (let i = 0; i < 6; i++) await p.mouse.click(box.x + box.width*(.2 + .1*i), box.y + box.height*.75); await w(300);
  ok(await ev(d + '.st') == 'lecture' && await ev('WLLearn.isOpen() && !!document.querySelector("#wl-monty")'), 'keys and taps do not skip the lecture');
  const t1 = await ev(d + '.lec.t'); ok(t1 < 2.5, 'lecture clock was not sped up (' + t1.toFixed(2) + ' s)');
  await ev(d + '.paused = true'); const tp = await ev(d + '.lec.t'); await w(1200); ok(Math.abs(await ev(d + '.lec.t') - tp) < .05, 'Pause stops the lecture clock (it hides nothing, skips nothing)'); await ev(d + '.paused = false');
  await p.reload(); await w(7000); await ev('document.querySelector(".wll-play").click()'); await w(2500); ok(await ev(d + '.st') == 'lecture' && await ev(d + '.lec.t') < 3, 'a reload does not skip it: the lecture starts again');
  await w((tot - await ev(d + '.lec.t'))*1000 - 1500); ok(await ev(d + '.st') == 'lecture', 'still showing just before the end'); await w(2600); ok(await ev(d + '.st') == 'play', 'lecture ends by itself at the full time');
  ok(await ev(d + '.S.notes.length') == 1 && await ev(d + '.S.bag.wood') == 1, 'note written, wood in the bag');
  ok(await ev('!document.querySelector(".wlm-admin")'), 'no admin row for a player');
  // pass out: nothing lost
  await ev('(()=>{ const D = ' + d + '; D.S.got.air = 1; D.S.deck.air = {o:["a1", "a2"], i:2, last:"a2"}; D.P.air = .01; D.P.on = null; D.P.y = 300; })()'); await w(500); ok(await ev(d + '.st') == 'dark', 'air at 0: dark screen'); await w(3400); ok(await ev(d + '.st') == 'play' && await ev(d + '.S.bag.wood') == 1, 'wakes after 3 s with the bag kept');
  // forge
  await ev('(()=>{ const D = ' + d + '; D.S.bag.wood = 2; D.S.bag.limestone = 2; const j0 = D.jumpV(); D.forge(D.RECIPES[0]); window.__j = [j0, D.jumpV()]; })()'); ok(await ev('__j[1] > __j[0] && ' + d + '.S.gear.boots == 1 && ' + d + '.S.bag.wood == 0'), 'forge Trail Boots: materials used, jump higher');
  await ev('(()=>{ const D = ' + d + '; const o = D.L.led.find(o=>o.mat=="limestone"); D.S.got[o.i] = 1; })()');
  // 26d: mountain 2, the Ice Axe, Spiked Boots, a new day
  ok(await ev('(()=>{ const D = ' + d + '; D.go(2); return D.L.n; })()') == 1, 'Greywall Peak is closed until the top of Greenfoot Hill');
  const m2 = await ev('(()=>{ const D = ' + d + '; const l = D.build(2).led, H = 3200; let lo = 0, hi = 0, hmin = 999; for (let i=1;i<l.length-1;i++){ const dy = l[i].y-l[i-1].y; if (l[i-1].y <= H*.5) lo = Math.max(lo, dy); else { hi = Math.max(hi, dy); hmin = Math.min(hmin, dy); } } const c = m => l.filter(o=>o.mat==m).length; return {lo, hi, hmin, g:c("granite"), ice:c("ice"), w:c("wood"), iceOff:l.filter(o=>o.mat=="ice" && !o.ice).length}; })()'); console.log(JSON.stringify(m2));
  ok(m2.lo < 329*329/1800 && m2.hi < 372*372/1800 && m2.hmin > 329*329/1800, 'Greywall: lower half fits Trail Boots, upper half needs Spiked Boots and fits them'); ok(m2.g >= 5 && m2.ice >= 4 && m2.w >= 2 && m2.iceOff == 0, 'Greywall has enough granite, ice and wood');
  ok(await ev('(()=>{ const D = ' + d + '; D.S.bag.granite = 5; D.S.bag.ice = 2; D.S.bag.wood = 2; D.forge(D.RECIPES[2]); return D.S.gear.boots; })()') == 2, 'Spiked Boots forge after Trail Boots');
  await ev('(()=>{ const D = ' + d + '; D.S.top[1] = 1; D.go(2); const o = D.L.led.find(o=>o.ice && !o.mat); D.P.x = o.x + 20; D.P.y = o.y; D.P.on = o; D.P.vy = 0; D.P.dir = 1; D.P.air = 100; window.__x = D.P.x; })()'); await w(500); ok(await ev(d + '.L.n == 2 && ' + d + '.P.x > __x + 12'), 'no Ice Axe: you slide on an ice ledge');
  await ev('(()=>{ const D = ' + d + '; D.forge(D.RECIPES[1]); const o = D.L.led.find(o=>o.ice && !o.mat); D.P.x = o.x + 20; D.P.y = o.y; D.P.on = o; D.P.vy = 0; D.P.air = 100; window.__x = D.P.x; })()'); await w(500); ok(await ev(d + '.S.gear.axe == 1 && Math.abs(' + d + '.P.x - __x) < 1'), 'Ice Axe: no sliding');
  ok(await ev('(()=>{ const D = ' + d + '; const n = Object.keys(D.S.got).length; D.S.got.air = 1; D.S.deck.air = {o:["a1", "a2"], i:2, last:"a2"}; D.newDay(); return n > 1 && Object.keys(D.S.got).join() == "air" && D.S.notes.length == 1 && D.S.gear.boots == 2; })()'), 'a new day brings pick-ups back and keeps notes and gear');
  const m3 = await ev('(()=>{ const D = ' + d + '; const l = D.build(3).led, H = 4800; let lo = 0, hi = 0, hmin = 999; for (let i=1;i<l.length-1;i++){ const dy = l[i].y-l[i-1].y; if (l[i-1].y <= H*.5) lo = Math.max(lo, dy); else { hi = Math.max(hi, dy); hmin = Math.min(hmin, dy); } } const c = m => l.filter(o=>o.mat==m).length; return {lo, hi, hmin, b:c("basalt"), o:c("obsidian"), p:c("pumice")}; })()'); console.log(JSON.stringify(m3));
  ok(m3.lo < 372*372/1800 && m3.hi < 401*401/1800 && m3.hmin > 372*372/1800, 'Emberhorn: lower half fits Spiked Boots, upper half needs Basalt-soled Boots and fits them'); ok(m3.b >= 6 && m3.o >= 4 && m3.p >= 3, 'Emberhorn has basalt, obsidian and pumice');
  ok(await ev('(()=>{ const D = ' + d + '; D.go(3); const a = D.L.n; D.S.top[2] = 1; D.go(3); const b = D.L.n; D.S.bag.basalt = 3; D.S.bag.obsidian = 2; D.forge(D.RECIPES[3]); return a == 2 && b == 3 && D.S.gear.boots == 3 && D.jumpV() == 401; })()'), 'Emberhorn opens after Greywall; Basalt-soled Boots forge');
  const m4 = await ev('(()=>{ const D = ' + d + '; const l = D.build(4).led, H = 6400; let lo = 0, hi = 0; for (let i=1;i<l.length-1;i++){ const dy = l[i].y-l[i-1].y; if (l[i-1].y <= H*.5) lo = Math.max(lo, dy); else hi = Math.max(hi, dy); } const c = m => l.filter(o=>o.mat==m).length; return {lo, hi, m:c("marble"), i:c("ice"), s:c("summit")}; })()'); console.log(JSON.stringify(m4));
  ok(m4.lo < 401*401/1800 && m4.hi < 455*455/1800 && m4.hi > 401*401/1800, 'Old Crown: lower half fits Basalt-soled Boots, upper half needs Crown Boots and fits them'); ok(m4.m >= 6 && m4.i >= 4 && m4.s >= 1, 'Old Crown has marble, ice and summit limestone');
  ok(await ev('(()=>{ const D = ' + d + '; const a0 = D.airMax(); D.S.bag.pumice = 2; D.S.bag.obsidian = 1; D.forge(D.RECIPES[4]); D.S.top[3] = 1; D.go(4); D.S.bag.marble = 3; D.S.bag.ice = 2; D.forge(D.RECIPES[5]); return a0 == 100 && D.airMax() == 160 && D.P.air == 160 && D.L.n == 4 && D.S.gear.boots == 4 && D.jumpV() == 455; })()'), 'Bigger Air Bottle gives more air; Old Crown opens after Emberhorn; Crown Boots forge');
  await ev('(()=>{ const D = ' + d + '; D.S.gear.boots = 1; D.S.gear.air = 0; D.S.bag = {wood:0}; D.go(1); })()');
  // save / reload
  await ev(d + '.save(true)'); await w(300); ok(await ev('!!' + app + '.P.gdata.monty && ' + app + '.P.gdata.monty.gear.boots == 1'), 'account copy written'); ok(await ev(app + '.P.tickets') == tix0, 'no tickets given or taken');
  await p.reload(); await w(7000); ok(await ev('WLLearn.isOpen()'), 'reload: back in the Learn Arcade'); await ev('document.querySelector(".wll-notes").click()'); await w(1500); ok(await ev('document.querySelector(".wll-notelist") && document.querySelector(".wll-notelist").textContent.length > 40'), 'Field Notes page lists the note after reload');
  await p.keyboard.press('Escape'); await w(300); await ev('document.querySelector(".wll-play").click()'); await w(2000); ok(await ev(d + '.S.gear.boots == 1 && ' + d + '.S.notes.length == 1'), 'reload: boots and notes kept');
  // calendar is open to the child
  await p.keyboard.press('Escape'); await w(400); ok(await ev('WLLearn._dbg().view') == 'lobby' && await ev('!document.querySelector("#wl-monty")'), 'Escape in the game goes back to the Learn lobby'); await ev('document.querySelector(".wll-cal").click()'); await w(1500); ok(await ev('WLLearn._dbg().view') == 'cal' && await ev('document.querySelector("#wl-learn").textContent.length > 200'), 'calendar opens inside the Learn Arcade');
  // leave with the right code once the lock is over
  await ev('localStorage.removeItem("wl-learn-lock")'); await p.keyboard.press('Escape'); await w(300); await ev('document.querySelector(".wll-leave").click()'); await w(300); await type('4827'); await w(500); ok(await ev('!WLLearn.isOpen()'), 'right code leaves'); ok(await ev('localStorage.getItem("wl-learn-in:" + ' + app + '.profKey()) != "1"'), 'left: a reload will not put you back in');
  const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok(!e2.length, 'no page errors ' + e2.slice(0, 3).join(' | ')); await b.close(); })();
