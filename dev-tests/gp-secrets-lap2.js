// Games Polish, lap 2: Secrets (42c). Keeper's Rounds (six harder riddles, no tickets, no score, `r2` in the save), secret hints after a place is solved, the idle line, Juniper, seals, scene animations, reload, old saves.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const src = fs.readFileSync(__dirname + '/../games-secrets.js', 'utf8');
 ok('no emoji or symbol characters in the Secrets code', !/[^\x00-\x7F]/.test(src), (src.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 const open = async (q, a) => { await q.evaluate(a + '.open("secrets")'); await q.waitForTimeout(1500); };
 const G = (q, s) => q.evaluate('(()=>{ const s = window.Arcade._secrets, S = s && s.get(), st = s && s.st(), $ = x => document.querySelector("[data-gp=" + x + "]"), $$ = x => [...document.querySelectorAll("[data-gp=" + x + "]")]; ' + s + ' })()');
 const click = (q, sel) => q.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
 const key = (q, k) => q.evaluate(k => { document.body.dispatchEvent(new KeyboardEvent('keydown', {key:k, bubbles:true, cancelable:true})); }, k);
 const read = async (q, n) => { for (let i = 0; i < (n || 12); i++) await q.evaluate(() => document.querySelector('[data-gp=se-talk]').click()); };
 const money = q => q.evaluate('(()=>{ const P = ' + app + '.P; return JSON.stringify([P.tickets, (P.best || {}).secrets, (P.played || {}).secrets]); })()');
 const shot = process.argv[2];
 await open(p, app); await read(p);
 let r = await G(p, 'return {st, r2b:!!$("se-r2")};'); ok('a new story: no Keeper\'s round button, rounds closed', !r.r2b && !r.st.r2Open && r.st.r2 == 0, r);
 await click(p, '[data-gp=se-help]'); r = await G(p, 'return {tab:$("se-card").dataset.tab, t0:$("se-tab0").dataset.on, t1:!!$("se-tab1")};'); ok('the card opens on How to play and has two tabs', r.tab == '0' && r.t0 == '1' && r.t1, r);
 await click(p, '[data-gp=se-tab1]'); r = await G(p, 'const c = $("se-card"); return {tab:c.dataset.tab, lock:!!$("se-r2lock"), rows:$$("se-r2row").length, tries:$$("se-r2try").length, on:$$("se-seal").filter(e => e.dataset.on == "1").length, jun:!!$("se-jun").querySelector("svg path"), sum:$("se-r2sum").textContent, wide:c.scrollWidth <= c.clientWidth + 1, txt:c.textContent.slice(0, 400)};');
 ok('the Keeper\'s Rounds page: Juniper, the lock note, six locked rows, no way in yet', r.tab == '1' && r.lock && r.rows == 6 && r.tries == 0 && r.on == 0 && r.jun && /^0 of 6 rounds/.test(r.sum) && r.wide && /no tickets/.test(r.txt), r);
 if (shot) await p.screenshot({path:shot + '-rounds-locked.png'});
 await p.focus('[data-gp=se-tab0]'); await p.keyboard.press('Enter'); await p.waitForTimeout(150); r = await G(p, 'return {st, tab:$("se-card") && $("se-card").dataset.tab};'); ok('Enter on a focused tab presses the tab (the card stays open)', r.st.card && r.tab == '0', r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); r = await G(p, 'return s ? st : null;'); ok('Escape closes the card, not the game', r && !r.card, r);
 await p.evaluate(() => window.Arcade._secrets.solve2('attic')); r = await G(p, 'return {S, st};'); ok('a round cannot be done before the story is finished', !r.S.r2 && r.st.r2 == 0, r.st);
 // secret hints
 await click(p, '[data-gp=se-hint]'); r = await G(p, 'return st.talk;'); ok('before the puzzle is solved Hint is the puzzle hint', /Hint 1 of 3: Count things/.test(r), r);
 await p.evaluate(() => window.Arcade._secrets.solve('attic')); await read(p); await p.evaluate(() => window.Arcade._secrets.view(0)); await p.evaluate(() => [...document.querySelectorAll('button[aria-label=look]')].find(x => x.style.border.includes('dashed')).click()); await read(p);
 r = await G(p, 'return st.talk;'); ok('the idle line of a solved place counts the secrets left', /hunt for secrets here/.test(r), r);
 await click(p, '[data-gp=se-hint]'); r = await G(p, 'return st.talk;'); ok('after the puzzle Hint says where a secret hides', /Secret hint \(3 still hiding here\): look near the bottom, on the left/.test(r), r);
 await click(p, '[data-sec=mouse]'); await read(p); await click(p, '[data-gp=se-hint]'); r = await G(p, 'return st.talk;'); ok('the hint moves on to the next secret', /Secret hint \(2 still hiding here\): look near the top, on the right/.test(r), r);
 await click(p, '[data-sec=initial]'); await read(p); await click(p, '[data-sec=yoyo]'); await read(p); await click(p, '[data-gp=se-hint]'); r = await G(p, 'return st.talk;'); ok('all found: Hint says so', /Every secret in The Arcade Attic is found\./.test(r), r);
 r = await G(p, 'return st;'); ok('the last line is still waiting for a click', r.showing && r.lines == 0, r); await key(p, ' '); r = await G(p, 'return st;'); ok('a press on the last line puts it away (it used to stay for good): the idle line says all are found', !r.showing && /Every secret here is found/.test(r.talk), r);
 // finish the story
 for (const id of ['woods', 'cave', 'library', 'tower', 'vault']) { await p.evaluate(i => window.Arcade._secrets.solve(i), id); await p.waitForTimeout(50); }
 let seen = ''; for (let i = 0; i < 10; i++) { seen += ' | ' + (await G(p, 'return st.talk;')); await read(p, 1); }
 r = await G(p, 'return {S, st};'); ok('the story ends and tells about the Keeper\'s Rounds', r.S.done && r.S.paid.finale == 1 && /New: Keeper.s Rounds/.test(seen) && r.st.r2Open, {seen:seen.slice(-500)});
 await p.evaluate(() => window.Arcade._secrets.view(5)); await p.waitForTimeout(200);
 r = await G(p, 'const svg = $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]"); return {jun:svg.innerHTML.includes("M8 46q0 -17"), anim:svg.querySelectorAll("animate, animateTransform").length};'); ok('Juniper stands by the open vault door; the lantern glows (Animations on)', r.jun && r.anim >= 1, r);
 if (shot) await (await p.$('[data-gp=se-wrap]')).screenshot({path:shot + '-vault.png'});
 await p.evaluate(() => window.Arcade._secrets.view(1)); r = await G(p, 'return $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]").querySelectorAll("animate").length;'); ok('the owl blinks (Animations on)', r == 2, r);
 await p.evaluate(() => { window.Arcade.lowFx = true; window.Arcade._secrets.view(1); }); r = await G(p, 'return $("se-wrap").querySelector("svg[viewBox=\\"0 0 480 300\\"]").querySelectorAll("animate, animateTransform").length;'); ok('Animations off: nothing moves in the picture', r == 0, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // the rounds
 const m0 = await money(p), S0 = await G(p, 'return S;');
 await p.evaluate(() => window.Arcade._secrets.view(0)); r = await G(p, 'return {b:!!$("se-r2"), d:$("se-r2") && $("se-r2").dataset.done};'); ok('the Keeper\'s round button is under the picture', r.b && r.d == '0', r);
 await click(p, '[data-gp=se-r2]'); r = await G(p, 'return {st, t:$("se-modal").textContent, ups:document.querySelectorAll("[aria-label^=up]").length};'); ok('attic round: a four-number lock with the sum note', r.st.modal && /The four-number lock/.test(r.t) && /birds minus foxes/.test(r.t) && r.ups == 4, r);
 if (shot) await p.screenshot({path:shot + '-lock4.png'});
 for (const [i, n] of [[1,3],[2,7],[3,5]]) for (let k = 0; k < n; k++) await click(p, '[aria-label="up ' + i + '"]'); await p.waitForTimeout(500); r = await G(p, 'return st;'); ok('the old answer 3 7 5 does not open it', r.modal && r.r2 == 0, r);
 for (const [i, n] of [[1,1],[2,1],[3,7],[4,6]]) for (let k = 0; k < n; k++) await click(p, '[aria-label="up ' + i + '"]'); await p.waitForTimeout(500);
 r = await G(p, 'return {S, st, d:$("se-r2").dataset.done};'); ok('4 8 2 6 opens it: round 1 of 6, a line of story, the button gets its tick', r.S.r2 && r.S.r2.attic == 1 && r.st.r2 == 1 && !r.st.modal && /whistle/.test(r.st.talk) && r.d == '1', r);
 await read(p, 1); r = await G(p, 'return st.talk;'); ok('the round is counted in the text', /round 1 of 6 done/.test(r), r); await read(p);
 await p.evaluate(() => window.Arcade._secrets.puz('woods', true)); r = await G(p, 'return $("se-modal").textContent;'); ok('woods round: the long song', /long song/.test(r), r);
 await p.waitForTimeout(7 * 600 + 1700);
 for (let i = 0; i < 7; i++) { if (i == 6) { r = await G(p, 'return st;'); ok('six notes are not enough', r.modal && r.r2 == 1, r); } await p.evaluate(() => [...document.querySelectorAll('[aria-label^=lantern]')].forEach(x => { x.style.boxShadow = ''; })); await click(p, '[data-gp=se-step]'); await p.evaluate(() => { const l = [...document.querySelectorAll('[aria-label^=lantern]')].find(x => x.style.boxShadow); if (l) l.click(); }); await p.waitForTimeout(60); }
 await p.waitForTimeout(600); r = await G(p, 'return st;'); ok('woods round done after seven lanterns', r.r2 == 2 && !r.modal, r); await read(p);
 await p.evaluate(() => window.Arcade._secrets.puz('cave', true)); r = await G(p, 'const bx = $("se-beam").getBoundingClientRect(), w = $("se-wrap").getBoundingClientRect(); return {m:document.querySelectorAll("[data-m]").length, fit:bx.left >= w.left && bx.right <= w.right, w:bx.width};'); ok('cave round: ten mirrors in a bigger cave that fits', r.m == 10 && r.fit, r);
 if (shot) await p.screenshot({path:shot + '-cave2.png'});
 // set the four mirrors of the way by hand (read each from its drawn line), the decoys stay as they fell
 const want = {'0-4':'\\', '2-4':'/', '2-1':'/', '3-1':'\\'};
 for (const k of Object.keys(want)) { const cur = await p.evaluate(k => { const l = document.querySelector('[data-m="' + k + '"] line'); return +l.getAttribute('y1') > +l.getAttribute('y2') ? '/' : '\\'; }, k); if (cur != want[k]) await click(p, '[data-m="' + k + '"]'); }
 await p.waitForTimeout(800); r = await G(p, 'return st;'); ok('cave round done by turning the four mirrors by hand', r.r2 == 3 && !r.modal, r); await read(p);
 await p.evaluate(() => window.Arcade._secrets.puz('library', true)); r = await G(p, 'return $("se-modal").textContent;'); ok('library round: a new code, not readable at the start', /second page/.test(r) && /no bookmark/.test(r) && !/TRUE KEEPER/.test(r), r);
 for (let i = 0; i < 3; i++) await click(p, '[aria-label="one step more"]'); await p.waitForTimeout(900); r = await G(p, 'return st;'); ok('three steps (the old answer) do not solve it', r.modal && r.r2 == 3, r);
 for (let i = 0; i < 8; i++) await click(p, '[aria-label="one step more"]'); r = await G(p, 'return $("se-modal").textContent;'); await p.waitForTimeout(900); let r2 = await G(p, 'return st;'); ok('eleven steps read A TRUE KEEPER ALWAYS LOOKS TWICE', /A TRUE KEEPER ALWAYS LOOKS TWICE/.test(r) && r2.r2 == 4 && !r2.modal, {r, r2}); await read(p);
 await p.evaluate(() => window.Arcade._secrets.puz('tower', true)); r = await G(p, 'return {l:$("se-clocklbl").textContent, t:$("se-modal").textContent};'); ok('tower round: its own clock and the mirror riddle', /Little hand: the frog\. Big hand: the frog\./.test(r.l) && /right across the clock from the leaf/.test(r.t), r);
 for (let i = 0; i < 9; i++) await click(p, '[data-gp=se-hh]'); for (let i = 0; i < 5; i++) await click(p, '[data-gp=se-mm]'); r = await G(p, 'return $("se-clocklbl").textContent;'); await p.waitForTimeout(800); r2 = await G(p, 'return {S, st};');
 ok('little hand on the owl, big hand on the sun; the clock in the picture is not moved', /the owl\. Big hand: the sun/.test(r) && r2.st.r2 == 5 && JSON.stringify(r2.S.clk) == JSON.stringify(S0.clk), {r, st:r2.st, clk:r2.S.clk}); await read(p);
 await p.evaluate(() => { const s = window.Arcade._secrets; s.view(5); s.puz('vault', true); }); r = await G(p, 'return {n:$("se-slide").querySelectorAll("text").length, tiles:$("se-slide").querySelectorAll("button").length, t:$("se-modal").textContent};'); ok('vault round: eight tiles with no numbers', r.n == 0 && r.tiles == 8 && /No numbers/.test(r.t), r);
 if (shot) await p.screenshot({path:shot + '-slide2.png'});
 for (let i = 0; i < 60; i++) { if (!(await click(p, '[data-gp=se-step]'))) break; await p.waitForTimeout(25); } await p.waitForTimeout(800);
 seen = ''; for (let i = 0; i < 4; i++) { seen += ' | ' + (await G(p, 'return st.talk;')); await read(p, 1); }
 r = await G(p, 'return {S, st};'); ok('all six rounds: Head Keeper', r.st.r2 == 6 && /Head Keeper/.test(seen) && /round 6 of 6/.test(seen), {st:r.st, seen});
 const m1 = await money(p); const keepSame = k => JSON.stringify(r.S[k]) == JSON.stringify(S0[k]);
 ok('the rounds paid no tickets, moved no score and no play count, and left the story, the bag and the paid list alone', m1 == m0 && ['solved','paid','secrets','items','done','ch','loops'].every(keepSame), {m0, m1});
 await p.evaluate(() => window.Arcade._secrets.solve2('attic')); r = await G(p, 'return st;'); ok('a round done again stays done and says so', r.r2 == 6 && /whistle/.test(r.talk), r); await read(p);
 await p.evaluate(() => window.Arcade._secrets.help(1)); r = await G(p, 'return {on:$$("se-seal").filter(e => e.dataset.on == "1").length, tries:$$("se-r2try").map(e => e.textContent).join(","), sum:$("se-r2sum").textContent, lock:!!$("se-r2lock")};');
 ok('the page shows six gold seals', r.on == 6 && r.tries == 'Again,Again,Again,Again,Again,Again' && /6 of 6 rounds done\. You are the Head Keeper/.test(r.sum) && !r.lock, r);
 if (shot) await p.screenshot({path:shot + '-rounds.png'});
 await click(p, '[data-gp=se-r2try]'); r = await G(p, 'return {st, t:$("se-modal") && $("se-modal").textContent};'); ok('a button in the list opens that round and closes the card', !r.st.card && r.st.modal && /four-number lock/.test(r.t), r); await p.keyboard.press('Escape');
 // reload
 const before = await G(p, 'return S;');
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); r = await G(p, 'return {S, st};');
 ok('after a reload the rounds, the story and the tickets are as they were', JSON.stringify(r.S.r2) == JSON.stringify(before.r2) && r.st.r2 == 6 && JSON.stringify(r.S.paid) == JSON.stringify(before.paid) && JSON.stringify(r.S.secrets) == JSON.stringify(before.secrets) && r.S.done && (await money(p)) == m1, {m1, m2:await money(p), a:r.S.r2, b:before.r2, st:r.st});
 await p.evaluate(() => [...document.querySelectorAll('[data-gp=se-wrap] button')].find(x => /Play the story again/.test(x.textContent)).click()); await p.waitForTimeout(200);
 r = await G(p, 'return {S, st, b:!!$("se-r2")};'); ok('"Play the story again" keeps the rounds and the way into them', !r.S.done && r.st.r2 == 6 && r.st.r2Open && r.b && JSON.stringify(r.S.paid) == JSON.stringify(before.paid), r.st);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); r = await G(p, 'return st;'); ok('and they are still there after another reload', r.r2 == 6 && r.r2Open, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 3)); await b.close();

 // an old finished save (no r2) on a phone
 const done = {v:1, ch:5, items:['key','map','feather','crystal','page','gear','heart'], secrets:{'attic:mouse':1}, solved:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, paid:{p_attic:1, p_woods:1, p_cave:1, p_library:1, p_tower:1, p_vault:1, 's_attic:mouse':1, finale:1}, intro:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, hints:{}, clk:{h:9, m:30}, done:true, loops:2};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:done}}); const q = M.p; await open(q, M.app);
 r = await G(q, 'return {S, st, b:!!$("se-r2")};'); const same = k => JSON.stringify(r.S[k]) == JSON.stringify(done[k]);
 ok('phone: an old finished save loads unchanged and has the rounds open', ['ch','items','secrets','solved','paid','intro','clk','done','loops'].every(same) && !r.S.r2 && r.st.r2Open && r.st.r2 == 0 && r.b, r);
 await q.evaluate(() => window.Arcade._secrets.view(0)); await q.tap('[data-gp=se-r2]'); await q.waitForTimeout(200); r = await G(q, 'const m = $("se-modal"), w = $("se-wrap").getBoundingClientRect(); return {st, wide:m.scrollWidth <= m.clientWidth + 1, ups:document.querySelectorAll("[aria-label^=up]").length, btns:[...m.querySelectorAll("button")].every(e => { const r = e.getBoundingClientRect(); return r.left >= w.left - 1 && r.right <= w.right + 1; })};');
 ok('phone: a tap on the button opens the four-number lock and it fits', r.st.modal && r.wide && r.ups == 4 && r.btns, r); if (shot) await q.screenshot({path:shot + '-phone-lock4.png'});
 await q.evaluate(() => window.Arcade._secrets.puz('cave', true)); r = await G(q, 'const bx = $("se-beam").getBoundingClientRect(), w = $("se-wrap").getBoundingClientRect(), m = $("se-modal"), mm = document.querySelector("[data-m]").getBoundingClientRect(); return {fit:bx.left >= w.left && bx.right <= w.right, wide:m.scrollWidth <= m.clientWidth + 1, cell:mm.width};');
 ok('phone: the bigger cave fits and a mirror is big enough for a finger', r.fit && r.wide && r.cell >= 26, r); if (shot) await q.screenshot({path:shot + '-phone-cave2.png'});
 for (let i = 0; i < 5; i++) { await q.evaluate(() => { const e = document.querySelector('[data-gp=se-step]'); if (e) e.click(); }); await q.waitForTimeout(60); } await q.waitForTimeout(700); r = await G(q, 'return {S, st};'); ok('phone: Help me solves the cave round one step at a time', r.S.r2 && r.S.r2.cave == 1 && r.st.r2 == 1, r.st);
 await q.evaluate(() => window.Arcade._secrets.help(1)); r = await G(q, 'const c = $("se-card"); return {wide:c.scrollWidth <= c.clientWidth + 1, on:$$("se-seal").filter(e => e.dataset.on == "1").length, tries:$$("se-r2try").length};'); ok('phone: the Rounds page fits the width, one seal', r.wide && r.on == 1 && r.tries == 6, r); if (shot) await q.screenshot({path:shot + '-phone-rounds.png'});
 const e2 = M.errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 3)); await M.b.close();

 // a save whose r2 is not readable keeps everything else
 const N = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:{...done, r2:'x'}}}); await open(N.p, N.app);
 r = await G(N.p, 'return {S, st};'); ok('a save with a broken r2 keeps its story and simply has no rounds done', r.S.done && r.S.paid.finale == 1 && r.S.loops == 2 && r.st.r2 == 0 && r.st.r2Open, r.st);
 const N2 = N; await N2.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
