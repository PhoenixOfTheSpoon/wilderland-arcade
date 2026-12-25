// Games Polish, lap 3: Secrets (44e). Richer scenes (24 new drawn things), Juniper's checklist (four things to find in every solved place: no tickets, no score, `ck` in the save),
// the third card tab, the H key, the keyboard keeps its place on the tabs, old saves, reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const src = fs.readFileSync(__dirname + '/../games-secrets.js', 'utf8');
 ok('no emoji or symbol characters in the Secrets code', !/[^\x00-\x7F]/.test(src), (src.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 const open = async (q, a) => { await q.evaluate(a + '.open("secrets")'); await q.waitForTimeout(1500); };
 const G = (q, s) => q.evaluate('(()=>{ const s = window.Arcade._secrets, S = s && s.get(), st = s && s.st(), $ = x => document.querySelector("[data-gp=" + x + "]"), $$ = x => [...document.querySelectorAll("[data-gp=" + x + "]")]; ' + s + ' })()');
 const click = (q, sel) => q.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
 const read = async (q, n) => { for (let i = 0; i < (n || 12); i++) await q.evaluate(() => document.querySelector('[data-gp=se-talk]').click()); };
 const money = (q, a) => q.evaluate('(()=>{ const P = ' + a + '.P; return JSON.stringify([P.tickets, P.earned, (P.best || {}).secrets, (P.played || {}).secrets, P.stats]); })()');
 const shot = process.argv[2];
 await open(p, app); await read(p);
 // ---- the data ----
 let r = await G(p, 'const C = s.CHECK, ids = s.SCENES.map(x => x.id); const all = ids.flatMap(i => C[i].map(c => ({...c, p:i}))); const near = []; ids.forEach(i => { C[i].forEach(c => { (s.SECRETS[i] || []).forEach(x => { if (Math.hypot(c.x - x.x, c.y - x.y) < c.r + Math.max(x.r, 20)) near.push(i + ":" + c.id + "/" + x.id); }); C[i].forEach(d => { if (d != c && Math.hypot(c.x - d.x, c.y - d.y) < c.r + d.r) near.push(i + ":" + c.id + "/" + d.id); }); }); }); return {n:all.length, per:ids.map(i => C[i].length).join(), NS:s.N_SECRETS, N:st.N_CK, near, out:all.filter(c => c.x - c.r < 0 || c.x + c.r > 480 || c.y - c.r < 0 || c.y + c.r > 300).map(c => c.id), bad:all.filter(c => !c.n || !c.t || !c.d || /[^\\x00-\\x7F]/.test(c.n + c.d)).length};');
 ok('24 checklist things, four in every place; still 15 secrets', r.n == 24 && r.N == 24 && r.per == '4,4,4,4,4,4' && r.NS == 15 && r.bad == 0, r);
 ok('no checklist thing lies over a secret or over another one, and all are inside the picture', r.near.length == 0 && r.out.length == 0, r);
 // ---- a new story: the things are drawn and can be looked at, but there is no list yet ----
 r = await G(p, 'const svg = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]"); return {looks:document.querySelectorAll("button[data-ck]:not([data-ck=\\"\\"])").length, btn:!!$("se-ck"), kite:svg.innerHTML.includes("M455 100l16 24"), st, stars:(svg.innerHTML.match(/fill="#ffe14f"/g) || []).length};');
 ok('the attic shows its four new things; no Checklist button before the puzzle is solved', r.looks == 4 && !r.btn && r.kite && r.st.ck == 0 && r.st.ckOpen == 0, r);
 ok('the attic still has exactly 5 stars to count', r.stars == 5, r.stars);
 const m0 = await money(p, app);
 await click(p, '[data-ck=kite]'); r = await G(p, 'return {S, st, marks:$$("se-ckmark").length};'); ok('a thing looked at before the list is open: its line, nothing ticked, nothing saved', /A red kite with a long tail/.test(r.st.talk) && !r.S.ck && r.marks == 0, r.st);
 // ---- H and the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await G(p, 'const c = $("se-card"); return {tab:c && c.dataset.tab, t2:!!$("se-tab2"), txt:c ? c.textContent : "", fit:c && c.scrollWidth <= c.clientWidth + 1};');
 ok('H opens the card on How to play; it has three tabs and tells about the checklist and H', r.tab == '0' && r.t2 && /Juniper.s checklist: a solved place/.test(r.txt) && /H opens and closes this card/.test(r.txt) && r.fit, r);
 await p.focus('[data-gp=se-tab2]'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
 r = await G(p, 'const c = $("se-card"), a = document.activeElement; return {tab:c && c.dataset.tab, foc:a && a.dataset.gp, on:$("se-tab2").dataset.on, rows:$$("se-ckrow").length, items:$$("se-ckitem").length, sum:$("se-cksum").textContent, txt:c.textContent, fit:c.scrollWidth <= c.clientWidth + 1};');
 ok('Enter on the Checklist tab opens its page and the keyboard stays on that tab', r.tab == '2' && r.foc == 'se-tab2' && r.on == '1', r);
 ok('the page: six locked rows, nothing named yet, 0 of 24', r.rows == 6 && r.items == 0 && /^0 of 24 ticked off/.test(r.sum) && /pays no tickets/.test(r.txt) && (r.txt.match(/Opens when the puzzle of this place is solved/g) || []).length == 6 && !/kite/.test(r.txt) && r.fit, r);
 if (shot) await (await p.$('[data-gp=se-wrap]')).screenshot({path:shot + '-ck-locked.png'});
 await p.keyboard.press('h'); await p.waitForTimeout(100); r = await G(p, 'return s ? st : null;'); ok('H closes the card, not the game', r && !r.card, r);
 await p.keyboard.press('H'); await p.waitForTimeout(100); r = await G(p, 'return st;'); ok('capital H opens it too', r.card, r); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 await p.evaluate(() => window.Arcade._secrets.puz('attic')); await p.keyboard.press('h'); await p.waitForTimeout(100); r = await G(p, 'return st;'); ok('H does nothing while a puzzle is open', r.modal && !r.card, r); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 // ---- solving a place opens its list ----
 await p.evaluate(() => window.Arcade._secrets.solve('attic')); let seen = ''; for (let i = 0; i < 6; i++) { seen += ' | ' + (await G(p, 'return st.talk;')); await read(p, 1); }
 ok('solving the place tells about its checklist', /Juniper.s checklist for The Arcade Attic is open now/.test(seen), seen.slice(-400));
 await p.evaluate(() => window.Arcade._secrets.view(0)); await read(p);
 const m1 = await money(p, app);
 r = await G(p, 'return {b:$("se-ck") && $("se-ck").textContent, st};'); ok('the solved attic has a Checklist 0/4 button', r.b == 'Checklist 0/4' && r.st.ckOpen == 1, r);
 await click(p, '[data-gp=se-ck]'); r = await G(p, 'return st.talk;'); ok('the button names the four things', /Still to find: the red kite, the blue teapot, the cobweb, the rocking horse\./.test(r), r);
 await click(p, '[data-ck=kite]'); await p.waitForTimeout(150); r = await G(p, 'return {S, st, marks:$$("se-ckmark").length, b:$("se-ck").textContent};');
 ok('a tap on the kite ticks it off: a mark in the picture, 1/4, one key in the save', /On the checklist: the red kite\. \(1 of 4 here\)/.test(r.st.talk) && r.S.ck['attic:kite'] == 1 && Object.keys(r.S.ck).length == 1 && r.marks == 1 && r.b == 'Checklist 1/4' && r.st.ck == 1, r.st);
 if (shot) await (await p.$('[data-gp=se-wrap]')).screenshot({path:shot + '-attic.png'});
 await read(p); await click(p, '[data-ck=kite]'); r = await G(p, 'return {S, st};'); ok('a second tap only reads its line again', /A red kite with a long tail/.test(r.st.talk) && !/On the checklist/.test(r.st.talk) && r.st.ck == 1, r.st);
 await read(p); await click(p, '[data-gp=se-ck]'); r = await G(p, 'return st.talk;'); ok('the button now names three', /\(1 of 4\)\. Still to find: the blue teapot, the cobweb, the rocking horse\./.test(r), r);
 await read(p); for (const id of ['teapot', 'web']) { await click(p, '[data-ck=' + id + ']'); await read(p); }
 const B = await p.evaluate(() => { const e = document.querySelector('[data-ck=horse]').getBoundingClientRect(); return {x:e.left + e.width/2, y:e.top + e.height/2}; });
 await p.mouse.click(B.x, B.y); await p.waitForTimeout(150); seen = ''; for (let i = 0; i < 4; i++) { seen += ' | ' + (await G(p, 'return st.talk;')); await read(p, 1); }
 r = await G(p, 'return {S, st, b:$("se-ck").textContent, marks:$$("se-ckmark").length};'); ok('a real mouse click on the horse finishes the attic list', /\(4 of 4 here\)/.test(seen) && /That is the whole checklist for The Arcade Attic/.test(seen) && r.b == 'Checklist 4/4' && r.marks == 4 && r.st.ck == 4, {seen, r:r.st});
 await click(p, '[data-gp=se-ck]'); r = await G(p, 'return st.talk;'); ok('the button says the list is done', /checklist for The Arcade Attic is done/.test(r), r); await read(p);
 ok('ticking pays no tickets and changes no score, play count or stat', (await money(p, app)) == m1, {m1, now:await money(p, app)});
 r = await G(p, 'return {sec:Object.keys(S.secrets).length, solved:Object.keys(S.solved).join(), paid:Object.keys(S.paid).join(), items:S.items.join()};'); ok('secrets, solved, paid and the bag are untouched by the list', r.sec == 0 && r.solved == 'attic' && r.paid == 'p_attic' && r.items == 'key', r);
 for (const id of ['mouse', 'initial', 'yoyo']) { await click(p, '[data-sec=' + id + ']'); await read(p); } r = await G(p, 'return {n:Object.keys(S.secrets).length, st};'); ok('the three attic secrets can still be found with the new things around them', r.n == 3 && r.st.stamps == 1, r);
 await p.evaluate(() => [...document.querySelectorAll('button[aria-label=look]')].find(x => x.style.border.includes('dashed')).click()); r = await G(p, 'return st.talk;'); ok('the puzzle circle still answers', /The trunk is empty now/.test(r), r); await read(p);
 await p.keyboard.press('h'); await click(p, '[data-gp=se-tab2]'); await p.waitForTimeout(100); r = await G(p, 'return {on:$$("se-ckitem").filter(e => e.dataset.on == "1").length, items:$$("se-ckitem").length, sum:$("se-cksum").textContent, txt:$("se-card").textContent};');
 ok('the card page lists the attic four as ticked, the other places locked', r.items == 4 && r.on == 4 && /^4 of 24 ticked off/.test(r.sum) && /1\. The Arcade Attic: 4 of 4/.test(r.txt), r);
 if (shot) await (await p.$('[data-gp=se-wrap]')).screenshot({path:shot + '-ck-card.png'});
 await p.keyboard.press('Escape'); await p.waitForTimeout(100);
 // ---- every scene draws and every thing can be ticked; the last one gets Juniper's line ----
 for (const id of ['woods', 'cave', 'library', 'tower', 'vault']) { await p.evaluate(i => window.Arcade._secrets.solve(i), id); await p.waitForTimeout(50); } await read(p, 30);
 const m2 = await money(p, app); let last = '';
 for (let i = 1; i < 6; i++) { await p.evaluate(i => window.Arcade._secrets.view(i), i); await p.waitForTimeout(120); await read(p);
   const ids = await p.evaluate(() => [...document.querySelectorAll('button[data-ck]:not([data-ck=""])')].map(e => e.dataset.ck));
   for (const id of ids) { await click(p, '[data-ck=' + id + ']'); await p.waitForTimeout(30); last = ''; for (let k = 0; k < 4; k++) { last += ' | ' + (await G(p, 'return st.talk;')); await read(p, 1); } }
   if (shot) await (await p.$('[data-gp=se-wrap]')).screenshot({path:shot + '-scene' + i + '.png'}); }
 r = await G(p, 'return {S, st};'); ok('all 24 ticked; the last one gets Juniper\'s line', r.st.ck == 24 && Object.keys(r.S.ck).length == 24 && /last thing on the whole checklist, all 24/.test(last), {last, st:r.st});
 ok('none of it paid or scored anything', (await money(p, app)) == m2, {m2, now:await money(p, app)});
 await p.evaluate(() => { window.Arcade.lowFx = true; window.Arcade._secrets.view(3); }); r = await G(p, 'const svg = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]"); return {a:svg.querySelectorAll("animate, animateTransform").length, octo:svg.innerHTML.includes("#c77ab0"), marks:$$("se-ckmark").length};'); ok('Animations off: nothing moves, the new things are still drawn', r.a == 0 && r.octo && r.marks == 4, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // ---- play the story again keeps the list; reload keeps it ----
 const before = await G(p, 'return S;');
 await p.evaluate(() => [...document.querySelectorAll('[data-gp=se-wrap] button')].find(x => /Play the story again/.test(x.textContent)).click()); await p.waitForTimeout(150); await read(p);
 r = await G(p, 'return {S, st, b:$("se-ck") && $("se-ck").textContent};'); ok('Play the story again keeps the checklist (and the attic list stays open)', Object.keys(r.S.ck).length == 24 && r.st.ck == 24 && r.b == 'Checklist 4/4' && !r.S.solved.attic && JSON.stringify(r.S.paid) == JSON.stringify(before.paid) && JSON.stringify(r.S.secrets) == JSON.stringify(before.secrets), r.st);
 await p.evaluate(app + '.unmountGame && 0'); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); r = await G(p, 'return {S, st, marks:$$("se-ckmark").length};');
 ok('after a reload the checklist, the secrets and the payments are as they were', Object.keys(r.S.ck).length == 24 && r.st.ck == 24 && r.marks == 4 && JSON.stringify(r.S.paid) == JSON.stringify(before.paid) && JSON.stringify(r.S.secrets) == JSON.stringify(before.secrets) && (await money(p, app)) == m2, {st:r.st, m2, now:await money(p, app)});
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 3)); await b.close();
 // ---- an old finished save on a phone: nothing lost, every list open at once ----
 const done = {v:1, ch:5, items:['key','map','feather','crystal','page','gear','heart'], secrets:{'attic:mouse':1}, solved:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, paid:{p_attic:1, p_woods:1, p_cave:1, p_library:1, p_tower:1, p_vault:1, 's_attic:mouse':1, finale:1}, intro:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, hints:{}, clk:{h:9, m:30}, done:true, loops:2, r2:{attic:1}};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:done}}); const q = M.p; await open(q, M.app); await read(q);
 r = await G(q, 'const w = $("se-wrap").getBoundingClientRect(); return {S, st, b:$("se-ck") && $("se-ck").textContent, w:w.width, iw:innerWidth, sw:document.documentElement.scrollWidth};');
 ok('an old finished save loads unchanged, with all six lists open and nothing ticked', !r.S.ck && r.st.ck == 0 && r.st.ckOpen == 6 && r.S.loops == 2 && r.S.r2.attic == 1 && r.S.done && r.S.secrets['attic:mouse'] == 1 && r.b == 'Checklist 0/4' && r.st.r2 == 1, r.st);
 ok('the game still fits the phone', r.w <= r.iw + 1, r);
 const mq = await money(q, M.app);
 const sz = await q.evaluate(() => [...document.querySelectorAll('button[data-ck]:not([data-ck=""])')].map(e => { const b = e.getBoundingClientRect(); return Math.round(Math.min(b.width, b.height)); }));
 ok('the things are big enough for a finger (at least 26 px)', sz.length == 4 && Math.min(...sz) >= 26, sz);
 const T = await q.evaluate(() => { const e = document.querySelector('[data-ck=roll]').getBoundingClientRect(); return {x:e.left + e.width/2, y:e.top + e.height/2}; });
 await q.touchscreen.tap(T.x, T.y); await q.waitForTimeout(200); r = await G(q, 'return {S, st};'); ok('a finger tap ticks the roll of tickets in the vault', r.S.ck && r.S.ck['vault:roll'] == 1 && /On the checklist: the roll of tickets/.test(r.st.talk), r.st);
 ok('and pays nothing', (await money(q, M.app)) == mq, {mq, now:await money(q, M.app)});
 await read(q); await click(q, '[data-gp=se-help]'); await click(q, '[data-gp=se-tab2]'); await q.waitForTimeout(150);
 r = await G(q, 'const c = $("se-card"), t = [...c.querySelectorAll("[data-gp^=se-tab]")].map(e => e.getBoundingClientRect()); return {fit:c.scrollWidth <= c.clientWidth + 1, items:$$("se-ckitem").length, on:$$("se-ckitem").filter(e => e.dataset.on == "1").length, tabsIn:t.every(b => b.right <= innerWidth + 1), txt:c.textContent.slice(0, 200)};');
 ok('the Checklist page on the phone: 24 things named, one ticked, nothing off the side, says Tap', r.fit && r.items == 24 && r.on == 1 && r.tabsIn && /Juniper.s checklist/.test(r.txt), r);
 if (shot) await q.screenshot({path:shot + '-phone-card.png'});
 await click(q, '[data-gp=se-ok]'); if (shot) await q.screenshot({path:shot + '-phone.png'});
 const e2 = M.errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 3)); await M.b.close();
 // ---- a broken ck field is dropped, the rest of the save is kept ----
 const N = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:{...done, ck:'x'}}}); await open(N.p, N.app);
 r = await G(N.p, 'return {S, st};'); ok('a checklist field that is not a list is ignored; the story, rounds and secrets are kept', !r.S.ck && r.st.ck == 0 && r.S.done && r.S.r2.attic == 1 && r.S.secrets['attic:mouse'] == 1 && !r.st.hold, r.st);
 await N.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
