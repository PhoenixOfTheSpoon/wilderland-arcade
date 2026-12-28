// Games Polish, lap 4: Secrets (45v). Juniper's riddles (twelve riddles answered by pressing a thing in a picture: no tickets, no score, `rd` in the save), four keeper's pins
// read from the save, the fourth card tab, Tab stays inside the card and a puzzle, small movements (Animations on only), old saves, reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const src = fs.readFileSync(__dirname + '/../games-secrets.js', 'utf8');
 ok('no emoji or symbol characters in the Secrets code', !/[^\x00-\x7F]/.test(src), (src.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const done = {v:1, ch:5, items:['key','map','feather','crystal','page','gear','heart'], secrets:{'attic:mouse':1}, solved:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, paid:{p_attic:1, p_woods:1, p_cave:1, p_library:1, p_tower:1, p_vault:1, 's_attic:mouse':1, finale:1}, intro:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, hints:{}, clk:{h:9, m:30}, done:true, loops:2, r2:{attic:1}};
 const open = async (q, a) => { await q.evaluate(a + '.open("secrets")'); await q.waitForTimeout(1500); };
 const G = (q, s) => q.evaluate('(()=>{ const s = window.Arcade._secrets, S = s && s.get(), st = s && s.st(), $ = x => document.querySelector("[data-gp=" + x + "]"), $$ = x => [...document.querySelectorAll("[data-gp=" + x + "]")]; ' + s + ' })()');
 const click = (q, sel) => q.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
 const read = async (q, n) => { for (let i = 0; i < (n || 12); i++) await q.evaluate(() => document.querySelector('[data-gp=se-talk]').click()); };
 const said = async q => { const out = []; for (let i = 0; i < 10; i++) { const t = await q.evaluate(() => { const s = window.Arcade._secrets.st(); return s.showing ? document.querySelector('[data-gp=se-talk]').firstChild.textContent : null; }); if (t == null) break; out.push(t); await q.evaluate(() => document.querySelector('[data-gp=se-talk]').click()); } return out.join(' || '); };
 const money = (q, a) => q.evaluate('(()=>{ const P = ' + a + '.P; return JSON.stringify([P.tickets, P.earned, (P.best || {}).secrets, (P.played || {}).secrets, P.stats]); })()');
 const where = q => q.evaluate(() => { const a = document.activeElement, c = document.querySelector('[data-gp=se-card]') || document.querySelector('[data-gp=se-modal]'); return !!(c && c.contains(a)); });
 const shot = process.argv[2];

 // ================= a new story =================
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); await open(p, app); await read(p);
 let r = await G(p, 'const R = s.RID, C = s.CHECK, ids = s.SCENES.map(x => x.id); return {n:R.length, per:ids.map(i => R.filter(q => q.p == i).length).join(), real:R.every(q => (C[q.p] || []).some(c => c.id == q.c)), uniq:new Set(R.map(q => q.p + ":" + q.c)).size, named:R.filter(q => { const th = C[q.p].find(c => c.id == q.c), w = th.n.replace(/^the /, "").split(" "); return w.some(x => x.length > 3 && q.q.toLowerCase().includes(x)); }).map(q => q.c), noRow:R.every((q, i) => !i || R[i-1].p != q.p), pins:s.PINS.length, bad:R.filter(q => /underground|dealer|radiant|warm below|hidden tree/i.test(q.q)).length};');
 ok('12 riddles, two for every place, each answered by a real checklist thing, no two in a row in one place', r.n == 12 && r.per == '2,2,2,2,2,2' && r.real && r.uniq == 12 && r.noRow && r.pins == 4 && r.bad == 0, r);
 ok('no riddle names its answer', r.named.length == 0, r.named);
 r = await G(p, 'return {btn:!!$("se-rd"), bar:$("se-rdbar").dataset.on, st, shown:getComputedStyle($("se-rdbar")).display};');
 ok('a new story has no Riddles button and no riddle bar', !r.btn && r.bar == '0' && r.shown == 'none' && !r.st.rdOpen && r.st.rd == 0 && !r.st.hunt, r);
 await p.keyboard.press('h'); await p.waitForTimeout(450);
 r = await G(p, 'const c = $("se-card"); return {tab:c && c.dataset.tab, t3:!!$("se-tab3"), pins:$$("se-pin").length, on:$$("se-pin").filter(e => e.dataset.on == "1").length, n:$("se-pins").dataset.n, fit:c.scrollWidth <= c.clientWidth + 1, pinsIn:$$("se-pin").every(e => { const a = e.getBoundingClientRect(), k = c.getBoundingClientRect(); return a.left >= k.left && a.right <= k.right + 1; }), txt:c.textContent};');
 ok('H opens the card: four tabs, four pins, none earned, nothing wider than the card', r.tab == '0' && r.t3 && r.pins == 4 && r.on == 0 && r.n == '0' && r.fit && r.pinsIn && /Tab walks its buttons/.test(r.txt) && /Riddles page/.test(r.txt), {...r, txt:0});
 if (shot) await p.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l4-card0.png'});
 let ins = 0, seen = new Set(); for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if (await where(p)) ins++; seen.add(await p.evaluate(() => document.activeElement.getAttribute('data-gp'))); }
 ok('Tab stays inside the card and goes round its buttons', ins == 12 && seen.has('se-tab0') && seen.has('se-tab3') && seen.has('se-ok') && seen.size == 5, {ins, seen:[...seen]});
 await p.keyboard.press('Shift+Tab'); ok('Shift+Tab stays inside too', await where(p));
 await p.evaluate(() => document.querySelector('[data-gp=se-tab3]').focus()); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
 r = await G(p, 'const c = $("se-card"), a = document.activeElement; return {tab:c.dataset.tab, foc:a && a.dataset.gp, lock:!!$("se-rdlock"), go:!!$("se-rdgo"), rows:$$("se-rdrow").length, hidden:$$("se-rdrow").filter(e => /not reached yet/.test(e.textContent)).length, sum:$("se-rdsum").textContent, fit:c.scrollWidth <= c.clientWidth + 1};');
 ok('Enter on the Riddles tab opens its page and keeps the keyboard there; it is locked and shows no riddle', r.tab == '3' && r.foc == 'se-tab3' && r.lock && !r.go && r.rows == 12 && r.hidden == 12 && /^0 of 12/.test(r.sum) && r.fit, r);
 await p.keyboard.press('h'); await p.waitForTimeout(450); r = await G(p, 'return st.card;'); ok('H closes the card', r === false, r);
 await p.evaluate(() => [...document.querySelectorAll('button[aria-label=look]')].find(x => x.style.border.includes('dashed')).click()); await p.waitForTimeout(300);
 ins = 0; for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); if (await where(p)) ins++; }
 r = await G(p, 'return st.modal;'); ok('Tab stays inside an open puzzle', r && ins == 10, {r, ins});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await G(p, 'return st;'); ok('Escape still closes the puzzle, not the game', !r.modal && !!r, r);
 r = await G(p, 'window.Arcade._secrets.rdStart(); return {st:window.Arcade._secrets.st()};'); ok('the hunt cannot start before the story is finished', !r.st.hunt && /finished once/.test(r.st.talk), r.st);
 await b.close();

 // ================= a finished story =================
 const F = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:done}}); const q = F.p; await open(q, F.app); await read(q);
 const m0 = await money(q, F.app), S0 = await G(q, 'return S;');
 r = await G(q, 'const svg = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]"); s.view(0); const svg2 = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]"); return {btn:$("se-rd") && $("se-rd").textContent, n:$("se-rd") && $("se-rd").dataset.n, a:svg2.querySelectorAll("animate, animateTransform").length, kite:svg2.innerHTML.includes("M455 100l16 24"), st};');
 ok('a finished story has the Riddles button; the kite and the rocking horse move (Animations on)', /Riddles 0\/12/.test(r.btn) && r.n == '0' && r.a >= 2 && r.kite && r.st.rdOpen && !r.st.hunt, r);
 r = await G(q, 'window.Arcade.lowFx = true; s.view(0); const a = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]").querySelectorAll("animate, animateTransform").length; s.view(2); const c = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]").querySelectorAll("animate, animateTransform").length; window.Arcade.lowFx = false; s.view(2); const d = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]").querySelectorAll("animate, animateTransform").length; s.view(0); return {a, c, d};');
 ok('Animations off: nothing moves; on, the cave has its ripple and glow', r.a == 0 && r.c == 0 && r.d >= 4, r);
 await click(q, '[data-gp=se-rd]'); await q.waitForTimeout(200);
 r = await G(q, 'const bar = $("se-rdbar"), w = $("se-wrap").getBoundingClientRect(), k = bar.getBoundingClientRect(); return {on:bar.dataset.on, txt:$("se-rdq").textContent, st, inW:k.left >= w.left && k.right <= w.right + 1, btn:$("se-rd").textContent, hunt:$("se-rd").dataset.hunt};');
 ok('the Riddles button starts the hunt: the first riddle stands over the text', r.on == '1' && /long tail/.test(r.txt) && r.st.hunt && r.st.cur == 'attic:kite' && r.inW && /hunt is on/.test(r.btn) && r.hunt == '1' && /Riddle 1 of 12 is above/.test(r.st.talk), r);
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l4-hunt.png'});
 await read(q); await click(q, 'button[data-ck=teapot]'); await q.waitForTimeout(150);
 r = await G(q, 'return {S, st};'); let t = await said(q);
 ok('a wrong guess costs nothing: it says so, the riddle stays, and the thing is ticked on the checklist as a press always did', !r.S.rd && r.st.rd == 0 && r.S.ck['attic:teapot'] == 1 && r.st.hunt && r.st.cur == 'attic:kite' && /the blue teapot\. It is not what the riddle means/.test(t), {t, st:r.st});
 await click(q, '[data-gp=se-rdhint]'); r = await G(q, 'return st.talk;'); ok('"Which place?" names the place', /Arcade Attic/.test(r), r); await read(q);
 await click(q, 'button[data-ck=kite]'); await q.waitForTimeout(250); r = await G(q, 'return {S, st, q:$("se-rdq").textContent};'); t = await said(q);
 ok('the right thing solves the riddle and the next one comes', r.S.rd['attic:kite'] == 1 && r.S.ck['attic:kite'] == 1 && r.st.rd == 1 && r.st.cur == 'woods:snail' && /house on my back/.test(r.q) && /Riddle solved: the red kite! \(1 of 12\)/.test(t) && /number 2 of 12/.test(t), {t, st:r.st});
 await click(q, 'button[data-sec=mouse]'); r = await G(q, 'return st.talk;'); ok('a found secret can still be read during a hunt', /tiny mouse/.test(r), r); await read(q);
 await q.keyboard.press('h'); await q.waitForTimeout(450);
 r = await G(q, 'const c = $("se-card"); return {tab:c.dataset.tab, on:$$("se-rdrow").filter(e => e.dataset.on == "1").length, cur:$$("se-rdrow").filter(e => e.dataset.cur == "1").map(e => e.textContent)[0], hid:$$("se-rdrow").filter(e => /not reached yet/.test(e.textContent)).length, ans:$$("se-rdrow")[0].textContent, go:$("se-rdgo").textContent, sum:$("se-rdsum").textContent, fit:c.scrollWidth <= c.clientWidth + 1};');
 ok('H in a hunt opens the Riddles page: one solved with its answer, the next one shown, ten still hidden', r.tab == '3' && r.on == 1 && /house on my back/.test(r.cur) && r.hid == 10 && /Answer: the red kite, in The Arcade Attic/.test(r.ans) && /Go on with the hunt/.test(r.go) && /^1 of 12/.test(r.sum) && r.fit, r);
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l4-card3.png'});
 await q.keyboard.press('Escape'); await q.waitForTimeout(150);
 await click(q, '[data-gp=se-rdstop]'); r = await G(q, 'return {st, bar:$("se-rdbar").dataset.on, btn:$("se-rd").textContent};'); ok('Stop ends the hunt and keeps what is solved', !r.st.hunt && r.bar == '0' && /Riddles 1\/12/.test(r.btn) && r.st.rd == 1, r); await read(q);
 await G(q, 's.view(1);'); await click(q, 'button[data-ck=snail]'); r = await G(q, 'return {S, st};'); ok('with the hunt stopped a press only ticks the checklist', r.st.rd == 1 && r.S.ck['woods:snail'] == 1 && !r.S.rd['woods:snail'], r.st); await read(q);
 // the rest of the riddles, place by place
 await q.keyboard.press('h'); await q.waitForTimeout(450); await click(q, '[data-gp=se-tab3]'); await click(q, '[data-gp=se-rdgo]'); await q.waitForTimeout(200); await read(q);
 r = await G(q, 'return st;'); ok('the card\'s button goes on with the hunt', r.hunt && !r.card && r.cur == 'woods:snail', r);
 let last = '';
 for (let i = 1; i < 12; i++) { const cur = (await G(q, 'return st.cur;')).split(':'); await G(q, 's.view(s.SCENES.findIndex(x => x.id == "' + cur[0] + '"));'); await click(q, 'button[data-ck=' + cur[1] + ']'); await q.waitForTimeout(120); last = await said(q); }
 r = await G(q, 'return {S, st, bar:$("se-rdbar").dataset.on, btn:$("se-rd").textContent};');
 ok('all twelve solved: the hunt ends by itself and the Riddle pin is named', r.st.rd == 12 && !r.st.hunt && r.bar == '0' && /Second book 0\/12/.test(r.btn) && r.st.pins[3] === true && /last riddle/.test(last) && /Riddle pin/.test(last) && r.st.cur == '', {last, st:r.st});
 const S1 = r.S;
 ok('the save only gained the riddles and ticks: story, bag, secrets, payments and rounds are as they were', JSON.stringify({...S1, rd:undefined, ck:undefined}) == JSON.stringify({...S0, rd:undefined, ck:undefined}) && Object.keys(S1.rd).length == 12 && Object.keys(S1).filter(k => !(k in S0)).sort().join() == 'ck,rd', {extra:Object.keys(S1).filter(k => !(k in S0))});
 ok('riddles paid nothing: tickets, earnings, best score, games played and stats are unchanged', (await money(q, F.app)) == m0, {m0, now:await money(q, F.app)});
 await click(q, '[data-gp=se-rd]'); r = await G(q, 'return st;'); ok('with the first twelve solved the button starts the second book (47q); Stop puts it away', r.hunt && r.rd == 12 && /Second book, riddle 1 of 12/.test(r.talk), r); await read(q); await click(q, '[data-gp=se-rdstop]'); await read(q);
 await q.keyboard.press('h'); await q.waitForTimeout(450); r = await G(q, 'return {tab:$("se-card").dataset.tab, on:$$("se-pin").map(e => e.dataset.on).join(""), sum:$("se-pinsum").textContent};'); ok('the card shows the Riddle pin as earned', r.tab == '0' && r.on == '0001' && /^1 of 4/.test(r.sum), r);
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l4-pins.png'});
 await q.keyboard.press('Escape');
 // play the story again keeps the riddles; so does a reload
 await q.evaluate(() => [...document.querySelectorAll('[data-gp=se-wrap] button')].find(x => x.textContent == 'Play the story again').click()); await q.waitForTimeout(200); await read(q);
 r = await G(q, 'return {S, st};'); ok('"Play the story again" keeps the riddles and the Riddles button', Object.keys(r.S.rd).length == 12 && r.st.rdOpen && r.st.rd == 12 && !r.S.done, r.st);
 await q.reload(); await q.waitForTimeout(5000); await open(q, F.app); r = await G(q, 'return {S, st, bar:$("se-rdbar").dataset.on};');
 ok('after a reload the riddles are kept and no hunt is running', Object.keys(r.S.rd).length == 12 && r.st.rd == 12 && !r.st.hunt && r.bar == '0' && JSON.stringify(r.S.paid) == JSON.stringify(S0.paid), r.st);
 ok('no page errors', F.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, F.errs.slice(0, 3)); await F.b.close();

 // ================= pins from an old save, a broken field, the phone =================
 const src2 = src.match(/const SECRETS = \{[\s\S]*?\n\};/)[0], secIds = [...src2.matchAll(/^\s+(\w+):\[(.*)$/gm)].flatMap(m => [...m[2].matchAll(/\{id:'(\w+)'/g)].map(x => m[1] + ':' + x[1]));
 const ckIds = [...src.match(/const CHECK = \{[\s\S]*?\n\};/)[0].matchAll(/^\s+(\w+):\[/gm)].map(m => m[1]);
 const ckAll = {}; { const blk = src.match(/const CHECK = \{[\s\S]*?\n\};/)[0]; let cur = ''; blk.split('\n').forEach(ln => { const m = ln.match(/^\s+(\w+):\[/); if (m) cur = m[1]; [...ln.matchAll(/\{id:'(\w+)', n:/g)].forEach(x => { ckAll[cur + ':' + x[1]] = 1; }); }); }
 const full = {...done, secrets:Object.fromEntries(secIds.map(k => [k, 1])), paid:{...done.paid, ...Object.fromEntries(secIds.map(k => ['s_' + k, 1])), allsecrets:1}, r2:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, ck:{...ckAll}}; delete full.ck['vault:roll'];
 ok('the test found 15 secrets and 24 checklist things in the code', secIds.length == 15 && Object.keys(ckAll).length == 24 && ckIds.length == 6, {s:secIds.length, c:Object.keys(ckAll).length});
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:full}}); const z = M.p; await open(z, M.app); await read(z);
 const before = await G(z, 'return JSON.stringify(S);'); const mz = await money(z, M.app);
 r = await G(z, 'return {st, same:JSON.stringify(S)};'); ok('an old save with every stamp and seal has two pins at once, and is loaded unchanged', r.st.pins.join() == 'true,true,false,false' && r.same == before && r.st.stamps == 6, r.st);
 await G(z, 's.view(5);'); await z.tap('button[data-ck=roll]'); await z.waitForTimeout(200); t = await said(z);
 r = await G(z, 'return st;'); ok('phone: the last thing on the checklist earns the List pin, and the talk says so', r.pins[2] === true && /List pin/.test(t) && r.ck == 24, {t, st:r});
 await z.tap('[data-gp=se-rd]'); await z.waitForTimeout(200); await read(z);
 r = await G(z, 'const bar = $("se-rdbar").getBoundingClientRect(), bs = [...$("se-rdbar").querySelectorAll("button")].map(e => e.getBoundingClientRect()); return {st, w:innerWidth, right:bar.right, bs:bs.map(k => [Math.round(k.right), Math.round(k.height)]), bIn:bs.every(k => k.right <= innerWidth && k.height >= 32), wrapW:$("se-wrap").scrollWidth <= $("se-wrap").clientWidth + 1};');
 ok('phone: the riddle bar and its two buttons fit the screen', r.st.hunt && r.right <= r.w + 1 && r.bIn && r.wrapW, r);
 if (shot) await z.screenshot({path:shot + '/l4-phone-hunt.png'});
 await G(z, 's.view(0);'); await z.tap('button[data-ck=kite]'); await z.waitForTimeout(200); r = await G(z, 'return st;'); ok('phone: a tap on the right thing solves the riddle', r.rd == 1 && r.cur == 'woods:snail', r); await read(z);
 for (let i = 1; i < 12; i++) { const cur = (await G(z, 'return st.cur;')).split(':'); await G(z, 's.view(s.SCENES.findIndex(x => x.id == "' + cur[0] + '"));'); await z.tap('button[data-ck=' + cur[1] + ']'); await z.waitForTimeout(120); last = await said(z); }
 r = await G(z, 'return st;'); ok('phone: the fourth pin makes the Head Keeper, and nothing was paid', r.pins.join() == 'true,true,true,true' && /all four pins/.test(last) && (await money(z, M.app)) == mz, {last, st:r});
 await z.tap('[data-gp=se-help]'); await z.waitForTimeout(500);
 r = await G(z, 'const c = $("se-card"); return {fit:c.scrollWidth <= c.clientWidth + 1, on:$$("se-pin").map(e => e.dataset.on).join(""), sum:$("se-pinsum").textContent, tabs:[...c.querySelectorAll("[data-gp^=se-tab]")].every(e => e.getBoundingClientRect().right <= innerWidth + 1)};');
 ok('phone: the card fits, four tabs, four pins earned', r.fit && r.on == '1111' && /Head Keeper/.test(r.sum) && r.tabs, r);
 if (shot) await z.screenshot({path:shot + '/l4-phone-card.png'});
 await z.tap('[data-gp=se-tab3]'); await z.waitForTimeout(250); r = await G(z, 'const c = $("se-card"); return {fit:c.scrollWidth <= c.clientWidth + 1, tab:c.dataset.tab, go:!!$("se-rdgo"), on:$$("se-rdrow").filter(e => e.dataset.on == "1").length};'); ok('phone: the Riddles page fits and lists twelve answers', r.fit && r.tab == '3' && r.go && r.on == 12, r);   /* 47q: the go button now starts the second book */
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 3)); await M.b.close();
 const N = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:{...done, rd:'x'}}}); await open(N.p, N.app);
 r = await G(N.p, 'return {S, st};'); ok('a riddle field that is not a list is ignored; the story, rounds and secrets are kept', !r.S.rd && r.st.rd == 0 && r.S.done && r.S.r2.attic == 1 && r.S.secrets['attic:mouse'] == 1 && !r.st.hold && r.st.rdOpen, r.st);
 await N.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
