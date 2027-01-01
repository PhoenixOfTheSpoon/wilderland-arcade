// Games Polish, lap 6: Secrets (50h). 'Play the story again' asks first (3 s, nothing changes on the first press), the earned keeper's pins are worn beside the
// name of the place (a press opens the card), the last page (three riddles for the secrets the second book left out, `rd3` in the save, the signed painting),
// old saves load unchanged, reload, the keyboard, the phone.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const src = fs.readFileSync(__dirname + '/../games-secrets.js', 'utf8');
 ok('no emoji or symbol characters in the Secrets code', !/[^\x00-\x7F]/.test(src), (src.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const rd11 = {'attic:kite':1, 'woods:snail':1, 'cave:puddle':1, 'library:glass':1, 'tower:pend':1, 'vault:broom':1, 'attic:horse':1, 'woods:sign':1, 'cave:shroom':1, 'library:anchor':1, 'tower:oil':1};
 const done = {v:1, ch:5, items:['key','map','feather','crystal','page','gear','heart'], secrets:{'attic:mouse':1}, solved:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, paid:{p_attic:1, p_woods:1, p_cave:1, p_library:1, p_tower:1, p_vault:1, 's_attic:mouse':1, finale:1}, intro:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, hints:{}, clk:{h:9, m:30}, done:true, loops:2, r2:{attic:1}, rd:{...rd11}, ck:{...rd11}};
 const open = async (q, a) => { await q.evaluate(a + '.open("secrets")'); await q.waitForTimeout(1500); };
 const G = (q, s) => q.evaluate('(()=>{ const s = window.Arcade._secrets, S = s && s.get(), st = s && s.st(), $ = x => document.querySelector("[data-gp=" + x + "]"), $$ = x => [...document.querySelectorAll("[data-gp=" + x + "]")]; ' + s + ' })()');
 const click = (q, sel) => q.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
 const read = async (q, n) => { for (let i = 0; i < (n || 12); i++) await q.evaluate(() => document.querySelector('[data-gp=se-talk]').click()); };
 const said = async q => { const out = []; for (let i = 0; i < 12; i++) { const t = await q.evaluate(() => { const s = window.Arcade._secrets.st(); return s.showing ? document.querySelector('[data-gp=se-talk]').firstChild.textContent : null; }); if (t == null) break; out.push(t); await q.evaluate(() => document.querySelector('[data-gp=se-talk]').click()); } return out.join(' | '); };
 const tix = (q, a) => q.evaluate(a + '.P.tickets');
 const go = async (q, place) => G(q, 's.view(s.SCENES.findIndex(x => x.id == "' + place + '"));');
 const money = (q, a) => q.evaluate('(()=>{ const P = ' + a + '.P; return JSON.stringify([P.tickets, P.earned, (P.best || {}).secrets, (P.played || {}).secrets, P.stats]); })()');
 const stored = (q, a) => q.evaluate('JSON.stringify(' + a + '.P.secrets)');
 const AG = 'const b = $("se-again"); return {has:!!b, txt:b && b.textContent, ask:b && b.dataset.ask, bg:b && b.style.background, again:st.again, done:S.done, talk:st.talk, S:JSON.stringify(S)};';
 const shot = process.argv[2];

 // ================= a finished story, eleven riddles, no pin yet =================
 const F = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:done}}); const q = F.p; await open(q, F.app); await read(q);
 const S0 = await G(q, 'return JSON.stringify(S);'), m0 = await money(q, F.app), st0 = await stored(q, F.app);
 const lists = await G(q, 'const o = {sec:{}, paid:{}, ck:{}, rd:{}, r2:{}}; for (const p in s.SECRETS) s.SECRETS[p].forEach(c => { o.sec[p + ":" + c.id] = 1; o.paid["s_" + p + ":" + c.id] = 1; }); for (const p in s.CHECK) s.CHECK[p].forEach(c => { o.ck[p + ":" + c.id] = 1; }); s.RID.forEach(r => { o.rd[r.p + ":" + r.c] = 1; }); s.SCENES.forEach(x => { o.r2[x.id] = 1; }); return o;');
 let r = await G(q, AG + '');
 let c = await G(q, 'return {coat:!!$("se-coat"), st};');
 ok('an old save loads unchanged: the button reads as before, no question, no pins worn yet', r.has && r.txt == 'Play the story again' && r.ask == '0' && !r.again && r.S == S0 && !c.coat && c.st.coatN == 0, {r, c:c.st});
 await click(q, '[data-gp=se-again]'); await q.waitForTimeout(150); r = await G(q, AG);
 ok('the first press only asks: the button turns red and says so, the text explains, nothing is changed or stored', r.txt == 'Sure? Press again' && r.ask == '1' && r.again && r.done === true && r.S == S0 && /Play the story again\?/.test(r.talk) && /kept/.test(r.talk) && /Press the button again/.test(r.talk) && (await money(q, F.app)) == m0 && (await stored(q, F.app)) == st0, r);
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l6-ask.png'});
 await G(q, 's.view(5);'); r = await G(q, AG); ok('a redraw of the picture keeps the question', r.ask == '1' && r.txt == 'Sure? Press again', r);
 await q.waitForTimeout(3300); r = await G(q, AG);
 ok('after 3 s the question is forgotten and the button is as before', r.txt == 'Play the story again' && r.ask == '0' && !r.again && r.done === true && r.S == S0, r);
 await click(q, '[data-gp=se-again]'); await q.waitForTimeout(3300); await click(q, '[data-gp=se-again]'); await q.waitForTimeout(150); r = await G(q, AG);
 ok('two presses more than 3 s apart are two questions, not a restart', r.ask == '1' && r.done === true && r.S == S0, r);
 await q.waitForTimeout(3300); await read(q);
 // the twelfth riddle earns the Riddle pin: it is worn beside the name of the place
 await G(q, 's.view(5); s.rdStart();'); await read(q); await click(q, 'button[data-ck=roll]'); await q.waitForTimeout(250);
 r = await G(q, 'const b = $("se-coat"), w = $("se-wrap").getBoundingClientRect(), k = b && b.getBoundingClientRect(); return {has:!!b, n:b && b.dataset.n, pop:b && b.dataset.pop, pins:b && [...b.querySelectorAll("[data-pin]")].map(e => e.dataset.pin).join(), svg:b && b.querySelectorAll("svg").length, in:k && k.left >= w.left && k.right <= w.right, h:k && k.height, st, label:b && b.getAttribute("aria-label")};');
 ok('the Riddle pin is worn beside the name of the place the moment it is earned, and pops once', r.has && r.n == '1' && r.pins == 'riddle' && r.svg == 1 && r.in && r.st.pins[3] && r.st.coatN == 1 && r.pop == '1' && /1 of 4/.test(r.label), r);
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l6-coat1.png'});
 await read(q); await G(q, 's.view(0);'); r = await G(q, 'const b = $("se-coat"); return {n:b && b.dataset.n, pop:b && b.dataset.pop || ""};'); ok('the pin stays in every place and does not pop again', r.n == '1' && r.pop == '', r);
 await click(q, '[data-gp=se-coat]'); await q.waitForTimeout(400);
 r = await G(q, 'return {card:st.card, tab:st.tab, sum:$("se-pinsum") && $("se-pinsum").textContent, on:$$("se-pin").filter(e => e.dataset.on == "1").length};');
 ok('a press on the pins opens the card at the pins, and the card says where they are worn', r.card && r.tab == 0 && /^1 of 4 pins/.test(r.sum) && /worn beside the name of the place/.test(r.sum) && r.on == 1, r);
 await q.keyboard.press('Escape'); await q.waitForTimeout(200); r = await G(q, 'return st;'); ok('Escape leaves the card, not the game', !r.card && !!r, r);
 // the keyboard: Enter asks, Enter again starts
 const S1 = await G(q, 'return S;'), m1 = await money(q, F.app);
 await q.evaluate(() => document.querySelector('[data-gp=se-again]').focus()); await q.keyboard.press('Enter'); await q.waitForTimeout(150);
 r = await G(q, AG + ''); const foc = await q.evaluate(() => document.activeElement && document.activeElement.dataset.gp);
 ok('Enter on the button asks and the keyboard stays on it', r.ask == '1' && r.done === true && foc == 'se-again', {r, foc});
 await q.keyboard.press('Enter'); await q.waitForTimeout(300); await read(q); r = await G(q, 'return {S, st, again:!!$("se-again"), coat:$("se-coat") && $("se-coat").dataset.n};');
 ok('the second press starts the story again and keeps everything earned', r.S.done === false && Object.keys(r.S.solved).length == 0 && r.S.ch == 0 && r.S.items.length == 0 && r.st.view == 0 && JSON.stringify(r.S.paid) == JSON.stringify(S1.paid) && JSON.stringify(r.S.secrets) == JSON.stringify(S1.secrets) && r.S.loops == 2 && JSON.stringify(r.S.rd) == JSON.stringify(S1.rd) && JSON.stringify(r.S.ck) == JSON.stringify(S1.ck) && JSON.stringify(r.S.r2) == JSON.stringify(S1.r2) && !r.again && r.coat == '1' && (await money(q, F.app)) == m1, r.S);
 const S2 = await G(q, 'return JSON.stringify(S);');
 await q.reload(); await q.waitForTimeout(5000); await open(q, F.app); await read(q);
 r = await G(q, 'const b = $("se-coat"); return {S:JSON.stringify(S), n:b && b.dataset.n, pop:b && b.dataset.pop || "", st};');
 ok('after a reload the save is the same, the pin is worn and does not pop', r.S == S2 && r.n == '1' && r.pop == '' && !r.st.again, r);
 ok('no page errors', F.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, F.errs.slice(0, 3)); await F.b.close();

 // ================= the phone: all four pins, the question by finger =================
 const full = {...done, secrets:lists.sec, paid:{...done.paid, ...lists.paid}, r2:lists.r2, ck:lists.ck, rd:lists.rd};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:full}}); const z = M.p; await open(z, M.app); await read(z);
 const Z0 = await G(z, 'return JSON.stringify(S);');
 r = await G(z, 'const b = $("se-coat"), w = $("se-wrap").getBoundingClientRect(), k = b.getBoundingClientRect(), ps = [...b.querySelectorAll("[data-pin]")].map(e => e.getBoundingClientRect()); return {n:b.dataset.n, pins:[...b.querySelectorAll("[data-pin]")].map(e => e.dataset.pin).join(), in:k.left >= w.left - 1 && k.right <= w.right + 1, h:Math.round(k.height), pw:Math.round(ps[0].width), pop:b.dataset.pop || "", st, top:[...$("se-hint").parentNode.children].every(e => { const t = e.getBoundingClientRect(); return t.left >= w.left - 1 && t.right <= w.right + 1; })};');
 ok('phone: all four pins are worn, inside the game, finger-sized, and the top bar still fits', r.n == '4' && r.pins == 'book,seal,page,riddle' && r.in && r.h >= 30 && r.pw >= 14 && r.pop == '' && r.top && r.st.pins.every(Boolean), r);
 if (shot) await z.screenshot({path:shot + '/l6-phone.png'});
 await z.locator('[data-gp=se-again]').scrollIntoViewIfNeeded(); await z.locator('[data-gp=se-again]').tap(); await z.waitForTimeout(200);
 r = await G(z, 'const b = $("se-again"), w = $("se-wrap").getBoundingClientRect(), k = b.getBoundingClientRect(); return {txt:b.textContent, ask:b.dataset.ask, in:k.left >= w.left - 1 && k.right <= w.right + 1, h:Math.round(k.height), done:S.done, same:JSON.stringify(S), talk:st.talk};');
 ok('phone: a tap asks (Tap again), the red button fits and is finger-sized, nothing changed', r.txt == 'Sure? Tap again' && r.ask == '1' && r.in && r.h >= 30 && r.done === true && r.same == Z0 && /Tap the button again/.test(r.talk), r);
 if (shot) await z.screenshot({path:shot + '/l6-phone-ask.png'});
 await z.locator('[data-gp=se-again]').tap(); await z.waitForTimeout(300); await read(z);
 r = await G(z, 'return {S, coat:$("se-coat") && $("se-coat").dataset.n, st};');
 ok('phone: the second tap starts the story again; secrets, rounds, checklist, riddles and all four pins are kept', r.S.done === false && Object.keys(r.S.solved).length == 0 && Object.keys(r.S.secrets).length == 15 && Object.keys(r.S.ck).length == 24 && Object.keys(r.S.rd).length == 12 && Object.keys(r.S.r2).length == 6 && r.S.loops == 2 && r.coat == '4' && r.st.pins.every(Boolean), r.S);
 await z.locator('[data-gp=se-coat]').tap(); await z.waitForTimeout(450); r = await G(z, 'return {card:st.card, sum:$("se-pinsum") && $("se-pinsum").textContent};'); ok('phone: a tap on the pins opens the card', r.card && /^4 of 4 pins/.test(r.sum) && /Head Keeper/.test(r.sum), r);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 3)); await M.b.close();

 // ================= the last page: three riddles for the secrets the second book left out =================
 { const rd2a = {'attic:mouse':1, 'woods:eyes':1, 'cave:bat':1, 'library:fish':1, 'tower:bell':1, 'vault:lantern':1, 'attic:yoyo':1, 'woods:gnome':1, 'cave:drawing':1, 'library:pearl':1, 'tower:pigeon':1};
  const sv = {...done, rd:lists.rd, ck:lists.ck, rd2:rd2a};
  const T = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:sv}}); const t = T.p; await open(t, T.app); await read(t);
  const T0 = await G(t, 'return S;');
  r = await G(t, 'const R = s.RID3, R2 = s.RID2, X = s.SECRETS, all = new Set([...R, ...R2].map(q => q.p + ":" + q.s)); return {n:R.length, real:R.every(q => (X[q.p] || []).some(c => c.id == q.s)), fresh:R.every(q => !R2.some(o => o.p == q.p && o.s == q.s)), all:all.size, N:s.N_SECRETS, named:R.filter(q => q.q.toLowerCase().includes(q.s) || q.n.replace(/^the /, "").split(/[ ,-]+/).some(w => w.length > 3 && q.q.toLowerCase().includes(w.toLowerCase()))).map(q => q.s), btn:$("se-rd").textContent, book:$("se-rd").dataset.book, st, same:JSON.stringify(S)};');
  ok('the last page has 3 riddles, each answered by a real secret the second book left out; the two together cover all 15', r.n == 3 && r.real && r.fresh && r.all == 15 && r.N == 15, r);
  ok('no riddle of the last page names its answer', r.named.length == 0, r.named);
  ok('eleven riddles of the second book solved: the last page is shut and the save is loaded unchanged', /Second book 11\/12/.test(r.btn) && r.book == '2' && !r.st.rd3Open && r.st.rd3 == 0 && r.st.cur3 == '' && r.same == JSON.stringify(T0), r.st);
  await t.keyboard.press('h'); await t.waitForTimeout(450); await click(t, '[data-gp=se-tab3]'); await t.waitForTimeout(200);
  r = await G(t, 'const c = $("se-card"); return {rows:$$("se-rd3row").length, hid:$$("se-rd3row").filter(e => /not reached yet/.test(e.textContent)).length, sum:$("se-rd3sum").textContent, sign:$("se-paint").dataset.sign, fit:c.scrollWidth <= c.clientWidth + 1};');
  ok('the Riddles page shows the last page locked: three hidden riddles, no signature', r.rows == 3 && r.hid == 3 && /Solve the second book to open the last page/.test(r.sum) && r.sign == '0' && r.fit, r);
  await t.keyboard.press('Escape'); await t.waitForTimeout(150);
  await G(t, 's.rdStart();'); await read(t); await go(t, 'vault'); await click(t, 'button[data-sec=photo]'); await t.waitForTimeout(500); let tt = await said(t);
  r = await G(t, 'return {st, btn:$("se-rd").textContent, book:$("se-rd").dataset.book, bar:$("se-rdbar").dataset.on};');
  ok('the twelfth riddle of the second book opens the last page: the talk says so and the button changes', /last riddle of the second book/.test(tt) && /last page of the book, with three riddles more/.test(tt) && r.st.rd2 == 12 && r.st.rd3Open && !r.st.hunt && r.bar == '0' && /Last page 0\/3/.test(r.btn) && r.book == '3' && r.st.cur3 == 'woods:clover', {tt, st:r.st, btn:r.btn});
  const mA = await money(t, T.app);
  await click(t, '[data-gp=se-rd]'); await t.waitForTimeout(200);
  r = await G(t, 'const bar = $("se-rdbar"); return {on:bar.dataset.on, book:bar.dataset.book, head:bar.textContent, txt:$("se-rdq").textContent, st};');
  ok('the button starts the last page: its first riddle stands over the text', r.on == '1' && r.book == '3' && /LAST PAGE: RIDDLE 1 OF 3/.test(r.head) && /three green hearts/.test(r.txt) && r.st.hunt && /Last page, riddle 1 of 3 is above/.test(r.st.talk) && /On this page every riddle means a hidden secret/.test(r.st.talk), r);
  if (shot) await t.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l6-page.png'});
  await read(t); await go(t, 'attic'); await click(t, 'button[data-ck=teapot]'); await t.waitForTimeout(150); tt = await said(t); r = await G(t, 'return {S, st};');
  ok('a checklist thing is a wrong guess on the last page: it says why and costs nothing', /the blue teapot\. The riddles of the last page all mean a hidden secret/.test(tt) && !r.S.rd3 && r.st.hunt && (await money(t, T.app)) == mA, {tt});
  await click(t, 'button[data-sec=mouse]'); await t.waitForTimeout(150); tt = await said(t); r = await G(t, 'return {S, st};');
  ok('a secret that is not the answer is a wrong guess too', /tiny mouse/.test(tt) && /not what the riddle means/.test(tt) && !r.S.rd3 && r.st.cur3 == 'woods:clover' && (await money(t, T.app)) == mA, {tt});
  await click(t, '[data-gp=se-rdhint]'); r = await G(t, 'return st.talk;'); ok('"Which place?" names the place', /Woods/.test(r), r); await read(t);
  await go(t, 'woods'); const x0 = await tix(t, T.app); await click(t, 'button[data-sec=clover]'); await t.waitForTimeout(500); tt = await said(t); r = await G(t, 'return {S, st, q:$("se-rdq").textContent, head:$("se-rdbar").textContent};'); const x1 = await tix(t, T.app);
  ok('a secret that was still hiding and IS the answer: found and paid once as a secret, and the riddle is solved', /SECRET FOUND!/.test(tt) && /Riddle solved: the four-leaf clover! \(last page, 1 of 3\)/.test(tt) && /number 2 of 3/.test(tt) && r.S.secrets['woods:clover'] == 1 && r.S.paid['s_woods:clover'] == 1 && r.S.rd3['woods:clover'] == 1 && r.st.cur3 == 'library:book' && /second half of a story/.test(r.q) && /RIDDLE 2 OF 3/.test(r.head) && x1 > x0, {tt, x0, x1});
  await click(t, 'button[data-sec=clover]'); await t.waitForTimeout(200); await read(t); ok('pressing it again pays nothing more', (await tix(t, T.app)) == x1, {});
  await t.keyboard.press('h'); await t.waitForTimeout(450);
  r = await G(t, 'return {tab:$("se-card").dataset.tab, on:$$("se-rd3row").filter(e => e.dataset.on == "1").length, cur:$$("se-rd3row").filter(e => e.dataset.cur == "1").map(e => e.textContent)[0], hid:$$("se-rd3row").filter(e => /not reached yet/.test(e.textContent)).length, ans:$$("se-rd3row")[0].textContent, go:$("se-rdgo") && $("se-rdgo").textContent, sum:$("se-rd3sum").textContent};');
  ok('H in the hunt opens the Riddles page: one solved with its answer, the next shown, one hidden', r.tab == '3' && r.on == 1 && /second half of a story/.test(r.cur) && r.hid == 1 && /Answer: the four-leaf clover, in /.test(r.ans) && /Go on with the hunt/.test(r.go) && /^1 of 3/.test(r.sum), r);
  await t.keyboard.press('Escape'); await t.waitForTimeout(150);
  await click(t, '[data-gp=se-rdstop]'); r = await G(t, 'return {st, btn:$("se-rd").textContent, n3:$("se-rd").dataset.n3};'); ok('Stop ends the hunt and keeps what is solved', !r.st.hunt && /Last page 1\/3/.test(r.btn) && r.n3 == '1', r); await read(t);
  await t.reload(); await t.waitForTimeout(5000); await open(t, T.app); await read(t);
  r = await G(t, 'return {S, st, btn:$("se-rd").textContent};'); ok('after a reload the solved riddle of the last page is kept and no hunt is running', r.S.rd3['woods:clover'] == 1 && r.st.rd3 == 1 && !r.st.hunt && /Last page 1\/3/.test(r.btn), r.st);
  await click(t, '[data-gp=se-rd]'); await read(t); await go(t, 'library'); await click(t, 'button[data-sec=book]'); await t.waitForTimeout(450); await read(t);
  await go(t, 'attic'); await click(t, 'button[data-sec=initial]'); await t.waitForTimeout(450); tt = await said(t);
  r = await G(t, 'return {S, st, btn:$("se-rd").textContent, bar:$("se-rdbar").dataset.on};');
  ok('all three solved: the hunt ends by itself and the talk says Juniper signs the painting', r.st.rd3 == 3 && !r.st.hunt && r.bar == '0' && /Last page 3\/3/.test(r.btn) && /very last riddle: all 27 are solved/.test(tt) && /signs the painting/.test(tt) && r.st.cur3 == '', {tt, st:r.st});
  const T1 = r.S, strip = o => JSON.stringify({...o, rd2:0, rd3:0, secrets:0, paid:0});
  ok('the save only gained: the only new field is rd3, every old key is still there', strip(T1) == strip(T0) && Object.keys(T1.rd3).length == 3 && Object.keys(T1).filter(k => !(k in T0)).join() == 'rd3' && ['secrets','paid','rd','rd2','ck'].every(k => Object.keys(T0[k]).every(x => T1[k][x] == T0[k][x])) && Object.keys(T1.paid).filter(k => !/^(p_|s_|finale$|allsecrets$)/.test(k)).length == 0, {extra:Object.keys(T1).filter(k => !(k in T0)), paid:Object.keys(T1.paid)});
  await click(t, '[data-gp=se-rd]'); r = await G(t, 'return st;'); ok('with everything solved the button only says so', !r.hunt && /every riddle Juniper ever wrote, all 27/.test(r.talk), r); await read(t);
  await t.keyboard.press('h'); await t.waitForTimeout(450); await click(t, '[data-gp=se-tab3]'); await t.waitForTimeout(200);
  r = await G(t, 'const c = $("se-card"), pa = $("se-paint"); return {paint:pa.dataset.on, sign:pa.dataset.sign, texts:[...pa.querySelectorAll("text")].map(e => e.textContent).join("|"), go:!!$("se-rdgo"), on:$$("se-rd3row").filter(e => e.dataset.on == "1").length, fit:c.scrollWidth <= c.clientWidth + 1, sum:$("se-rd3sum").textContent, cap:pa.nextSibling.textContent};');
  ok('the Riddles page shows the signed painting, three answers and no start button', r.paint == '1' && r.sign == '1' && /JUNIPER/.test(r.texts) && /THANK YOU, KEEPER/.test(r.texts) && !r.go && r.on == 3 && r.fit && /signed her painting/.test(r.sum) && /Signed by the painter/.test(r.cap), r);
  await t.evaluate(() => document.querySelector('[data-gp=se-paint]').scrollIntoView()); if (shot) await t.locator('[data-gp=se-paint]').screenshot({path:shot + '/l6-paint.png'});
  await t.keyboard.press('Escape');
  await t.evaluate(() => (b => { b.click(); b.click(); })(document.querySelector('[data-gp=se-again]'))); await t.waitForTimeout(200); await read(t);
  r = await G(t, 'return {S, st};'); ok('"Play the story again" keeps the last page', Object.keys(r.S.rd3).length == 3 && r.st.rd3Open && r.st.rd3 == 3 && !r.S.done && Object.keys(r.S.rd2).length == 12, r.st);
  ok('no page errors on the last page', T.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, T.errs.slice(0, 3)); await T.b.close();
  // the phone: the last riddle by finger
  const P3 = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:{...sv, secrets:lists.sec, paid:{...done.paid, ...lists.paid}, rd2:{...rd2a, 'vault:photo':1}, rd3:{'woods:clover':1, 'library:book':1}}}}); const y = P3.p; await open(y, P3.app); await read(y);
  await y.locator('[data-gp=se-rd]').tap(); await y.waitForTimeout(250);
  r = await G(y, 'const bar = $("se-rdbar"), w = $("se-wrap").getBoundingClientRect(), k = bar.getBoundingClientRect(); return {on:bar.dataset.on, book:bar.dataset.book, head:bar.textContent, in:k.left >= w.left - 1 && k.right <= w.right + 1, bt:[...bar.querySelectorAll("button")].map(b => Math.round(b.getBoundingClientRect().height)), st};');
  ok('phone: a tap starts the last page, its bar fits and its buttons are finger-sized', r.on == '1' && r.book == '3' && /LAST PAGE: RIDDLE 3 OF 3/.test(r.head) && r.in && r.bt.every(h => h >= 30) && r.st.hunt, r);
  if (shot) await y.screenshot({path:shot + '/l6-phone-page.png'});
  await read(y); await go(y, 'attic'); await y.locator('button[data-sec=initial]').tap(); await y.waitForTimeout(450); tt = await said(y); r = await G(y, 'return {S, st};');
  ok('phone: a tap on the right secret solves the very last riddle', r.st.rd3 == 3 && !r.st.hunt && /Riddle solved: the carved letters! \(last page, 3 of 3\)/.test(tt) && /signs the painting/.test(tt), {tt});
  await G(y, 's.help(3);'); await y.waitForTimeout(400); r = await G(y, 'const c = $("se-card"), pa = $("se-paint"), k = pa.getBoundingClientRect(), w = c.getBoundingClientRect(); return {sign:pa.dataset.sign, inW:k.left >= w.left && k.right <= w.right + 1, fit:c.scrollWidth <= c.clientWidth + 1};');
  ok('phone: the signed painting fits the card', r.sign == '1' && r.inW && r.fit, r);
  ok('no page errors on the phone (last page)', P3.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, P3.errs.slice(0, 3)); await P3.b.close(); }

 // ================= a new story =================
 const K = await L.start({ctx:{viewport:{width:1366,height:800}}, save:base}); const k = K.p; await open(k, K.app);
 r = await G(k, 'return {coat:!!$("se-coat"), again:!!$("se-again"), st, S};');
 ok('a new story: no pins worn, no button to play again, nothing new in the save', !r.coat && !r.again && !r.st.again && Object.keys(r.S).sort().join() == 'ch,clk,done,hints,intro,items,paid,secrets,solved,v', r);
 const wn = await k.evaluate(() => { const W = window.Arcade && (window.Arcade.WN || window.WN); return W ? [W.v, W.items[0][1]] : null; });
 ok('no page errors in a new story', K.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, K.errs.slice(0, 3)); await K.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
