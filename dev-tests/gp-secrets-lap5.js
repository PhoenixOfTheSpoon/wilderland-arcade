// Games Polish, lap 5: Secrets (47q). The second riddle book (twelve riddles answered by pressing a hidden secret: no tickets of its own, no score, `rd2` in the save),
// Juniper's painting on the Riddles page, finger-sized buttons on touch screens, 'Which place?' with a locked place, old saves, reload, the phone.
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
 const money = (q, a) => q.evaluate('(()=>{ const P = ' + a + '.P; return JSON.stringify([P.tickets, P.earned, (P.best || {}).secrets, (P.played || {}).secrets, P.stats]); })()');
 const played = (q, a) => q.evaluate('(()=>{ const P = ' + a + '.P; return JSON.stringify([(P.played || {}).secrets]); })()');
 const tix = (q, a) => q.evaluate(a + '.P.tickets');
 const go = async (q, place) => G(q, 's.view(s.SCENES.findIndex(x => x.id == "' + place + '"));');
 const shot = process.argv[2];

 // ================= a finished story with eleven riddles solved =================
 const F = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:done}}); const q = F.p; await open(q, F.app); await read(q);
 const S0 = await G(q, 'return S;');
 let r = await G(q, 'const R = s.RID2, X = s.SECRETS, ids = s.SCENES.map(x => x.id); return {n:R.length, per:ids.map(i => R.filter(q => q.p == i).length).join(), real:R.every(q => (X[q.p] || []).some(c => c.id == q.s)), uniq:new Set(R.map(q => q.p + ":" + q.s)).size, named:R.filter(q => q.q.toLowerCase().includes(q.s) || q.q.toLowerCase().includes("yo-yo") || q.q.toLowerCase().includes("raccoon")).map(q => q.s), noRow:R.every((q, i) => !i || R[i-1].p != q.p), names:R.every(q => q.n && q.q.length > 30)};');
 ok('12 riddles in the second book, two for every place, each answered by a real secret, no two in a row in one place', r.n == 12 && r.per == '2,2,2,2,2,2' && r.real && r.uniq == 12 && r.noRow && r.names, r);
 ok('no riddle of the second book names its answer', r.named.length == 0, r.named);
 r = await G(q, 'return {btn:$("se-rd").textContent, book:$("se-rd").dataset.book, st, same:JSON.stringify(S)};');
 ok('eleven riddles solved: the button is the old one, the second book is shut, the save is loaded unchanged', /Riddles 11\/12/.test(r.btn) && r.book == '1' && !r.st.rd2Open && r.st.rd2 == 0 && r.st.cur2 == '' && r.same == JSON.stringify(S0), r);
 await q.keyboard.press('h'); await q.waitForTimeout(450); await click(q, '[data-gp=se-tab3]'); await q.waitForTimeout(200);
 r = await G(q, 'const c = $("se-card"); return {lock:!!$("se-rd2lock"), rows:$$("se-rd2row").length, hid:$$("se-rd2row").filter(e => /not reached yet/.test(e.textContent)).length, sum:$("se-rd2sum").textContent, paint:$("se-paint").dataset.on, blur:$("se-paint").querySelector("svg").style.filter, go:$("se-rdgo").textContent, fit:c.scrollWidth <= c.clientWidth + 1, txt:c.textContent};');
 ok('the Riddles page shows the second book locked: twelve hidden riddles and a painting that cannot be seen yet', r.lock && r.rows == 12 && r.hid == 12 && /^0 of 12/.test(r.sum) && r.paint == '0' && /blur/.test(r.blur) && /Go on with riddle 12/.test(r.go) && r.fit && /still painting/.test(r.txt), {...r, txt:0});
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l5-locked.png'});
 await click(q, '[data-gp=se-rdgo]'); await q.waitForTimeout(200); await read(q);
 // a secret pressed in a hunt of the FIRST book is only a secret
 await go(q, 'attic'); await click(q, 'button[data-sec=mouse]'); r = await G(q, 'return {st, S};'); ok('first book: a secret pressed in a hunt is read as before', /tiny mouse/.test(r.st.talk) && !r.S.rd2 && !/riddle means/.test(r.st.talk), r.st); await read(q);
 await go(q, 'vault'); await click(q, 'button[data-ck=roll]'); await q.waitForTimeout(250); let t = await said(q);
 r = await G(q, 'return {st, btn:$("se-rd").textContent, book:$("se-rd").dataset.book, bar:$("se-rdbar").dataset.on};');
 ok('the twelfth riddle opens the second book: the talk says so and the button changes', /last riddle/.test(t) && /second riddle book/.test(t) && r.st.rd == 12 && r.st.rd2Open && !r.st.hunt && r.bar == '0' && /Second book 0\/12/.test(r.btn) && r.book == '2' && r.st.cur2 == 'attic:mouse', {t, st:r.st, btn:r.btn});
 const m0 = await money(q, F.app), pl0 = await played(q, F.app);
 await click(q, '[data-gp=se-rd]'); await q.waitForTimeout(200);
 r = await G(q, 'const bar = $("se-rdbar"); return {on:bar.dataset.on, book:bar.dataset.book, head:bar.textContent, txt:$("se-rdq").textContent, st, btn:$("se-rd").textContent};');
 ok('the button starts the second book: its first riddle stands over the text', r.on == '1' && r.book == '2' && /SECOND BOOK: RIDDLE 1 OF 12/.test(r.head) && /hole in the wall/.test(r.txt) && r.st.hunt && /hunt is on/.test(r.btn) && /Second book, riddle 1 of 12 is above/.test(r.st.talk) && /hidden secret/.test(r.st.talk), r);
 if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l5-hunt.png'});
 await read(q); await go(q, 'attic'); await click(q, 'button[data-ck=teapot]'); await q.waitForTimeout(150); t = await said(q); r = await G(q, 'return {S, st};');
 ok('a checklist thing is a wrong guess in the second book: it says why, costs nothing, and is ticked as always', /the blue teapot\. The riddles of the second book all mean a hidden secret/.test(t) && !r.S.rd2 && r.S.ck['attic:teapot'] == 1 && r.st.hunt && (await money(q, F.app)) == m0, {t});
 const t0 = await tix(q, F.app);
 await click(q, 'button[data-sec=yoyo]'); await q.waitForTimeout(500); t = await said(q); r = await G(q, 'return {S, st};'); const t1 = await tix(q, F.app);
 ok('a secret that was still hiding and is not the answer: it is found and paid as always, and the riddle stays', /SECRET FOUND! \(2 of 15\)/.test(t) && /not what the riddle means/.test(t) && r.S.secrets['attic:yoyo'] == 1 && r.S.paid['s_attic:yoyo'] == 1 && !r.S.rd2 && r.st.cur2 == 'attic:mouse' && t1 > t0, {t, t0, t1});
 const m1 = await money(q, F.app);
 await click(q, 'button[data-sec=mouse]'); await q.waitForTimeout(400); t = await said(q); r = await G(q, 'return {S, st, q:$("se-rdq").textContent, head:$("se-rdbar").textContent};');
 ok('the right secret (found long ago) solves the riddle, pays nothing, and the next riddle comes', /Riddle solved: the little mouse! \(second book, 1 of 12\)/.test(t) && /tiny mouse/.test(t) && /number 2 of 12/.test(t) && r.S.rd2['attic:mouse'] == 1 && r.st.rd2 == 1 && r.st.cur2 == 'woods:eyes' && /rings on its tail/.test(r.q) && /RIDDLE 2 OF 12/.test(r.head) && (await money(q, F.app)) == m1, {t, st:r.st});
 await click(q, '[data-gp=se-rdhint]'); r = await G(q, 'return st.talk;'); ok('"Which place?" names the place and says nothing about a lock when it is open', /Whispering Woods/.test(r) && !/locked/.test(r), r); await read(q);
 await go(q, 'woods'); const t2 = await tix(q, F.app); await click(q, 'button[data-sec=eyes]'); await q.waitForTimeout(500); t = await said(q); r = await G(q, 'return {S, st};');
 ok('a secret that was still hiding and IS the answer: found, paid once as a secret, and the riddle is solved', /SECRET FOUND! \(3 of 15\)/.test(t) && /Riddle solved: the two glowing eyes! \(second book, 2 of 12\)/.test(t) && r.S.secrets['woods:eyes'] == 1 && r.S.rd2['woods:eyes'] == 1 && r.st.cur2 == 'cave:bat' && (await tix(q, F.app)) > t2, {t});
 await q.keyboard.press('h'); await q.waitForTimeout(450);
 r = await G(q, 'const c = $("se-card"); return {tab:c.dataset.tab, on:$$("se-rd2row").filter(e => e.dataset.on == "1").length, cur:$$("se-rd2row").filter(e => e.dataset.cur == "1").map(e => e.textContent)[0], hid:$$("se-rd2row").filter(e => /not reached yet/.test(e.textContent)).length, ans:$$("se-rd2row")[0].textContent, go:$("se-rdgo").textContent, sum:$("se-rd2sum").textContent, lock:!!$("se-rd2lock"), on1:$$("se-rdrow").filter(e => e.dataset.on == "1").length, fit:c.scrollWidth <= c.clientWidth + 1};');
 ok('H in the hunt opens the Riddles page: two solved with answers, the next shown, nine hidden, the first book untouched', r.tab == '3' && r.on == 2 && /hang by my feet/.test(r.cur) && r.hid == 9 && /Answer: the little mouse, in The Arcade Attic/.test(r.ans) && /Go on with the hunt/.test(r.go) && /^2 of 12/.test(r.sum) && !r.lock && r.on1 == 12 && r.fit, r);
 await q.keyboard.press('Escape'); await q.waitForTimeout(150);
 await click(q, '[data-gp=se-rdstop]'); r = await G(q, 'return {st, bar:$("se-rdbar").dataset.on, btn:$("se-rd").textContent, n2:$("se-rd").dataset.n2};'); ok('Stop ends the hunt and keeps what is solved', !r.st.hunt && r.bar == '0' && /Second book 2\/12/.test(r.btn) && r.n2 == '2', r); await read(q);
 await go(q, 'cave'); await click(q, 'button[data-sec=bat]'); await q.waitForTimeout(300); r = await G(q, 'return {S, st};'); ok('with the hunt stopped a secret is only a secret', r.st.rd2 == 2 && r.S.secrets['cave:bat'] == 1 && !r.S.rd2['cave:bat'], r.st); await read(q);
 await click(q, '[data-gp=se-rd]'); await q.waitForTimeout(200); await read(q);
 let last = '';
 for (let i = 2; i < 12; i++) { const cur = (await G(q, 'return st.cur2;')).split(':'); await go(q, cur[0]); await click(q, 'button[data-sec=' + cur[1] + ']'); await q.waitForTimeout(450); last = await said(q); }
 r = await G(q, 'return {S, st, bar:$("se-rdbar").dataset.on, btn:$("se-rd").textContent};');
 ok('all twelve solved: the hunt ends by itself and the talk points to the painting', r.st.rd2 == 12 && !r.st.hunt && r.bar == '0' && /Last page 0\/3/.test(r.btn) && /last riddle of the second book/.test(last) && /painted something/.test(last) && r.st.cur2 == '', {last, st:r.st});
 const S1 = r.S, strip = o => JSON.stringify({...o, rd:0, rd2:0, ck:0, secrets:0, paid:0});
 ok('the save only gained: story, bag, rounds, clock and loops are as they were; every old key is still there', strip(S1) == strip(S0) && Object.keys(S1.rd2).length == 12 && Object.keys(S1).filter(k => !(k in S0)).join() == 'rd2' && ['secrets','paid','rd','ck'].every(k => Object.keys(S0[k]).every(x => S1[k][x] == S0[k][x])), {extra:Object.keys(S1).filter(k => !(k in S0))});
 { const pl1 = JSON.parse(await played(q, F.app))[0] | 0, newSec = Object.keys(S1.paid).filter(k => /^s_/.test(k) && !S0.paid[k]).length; ok('games counted since the book began = the secrets that were newly found and paid (as before this build); a solved riddle counts none', pl1 - (JSON.parse(pl0)[0] | 0) == newSec && newSec == 11, {pl0, pl1, newSec}); }
 r = await G(q, 'return {paidNew:Object.keys(S.paid).filter(k => !/^(p_|s_|finale$|allsecrets$)/.test(k))};'); ok('nothing new is ever paid: the only payments are the old ones (places, secrets, endings)', r.paidNew.length == 0, r);
 await click(q, '[data-gp=se-rd]'); r = await G(q, 'return st;'); ok('with both books done the button starts the last page (50h)', r.hunt && /Last page, riddle 1 of 3 is above/.test(r.talk), r); await read(q); await click(q, '[data-gp=se-rdstop]'); await read(q);
 await q.keyboard.press('h'); await q.waitForTimeout(450); await click(q, '[data-gp=se-tab3]'); await q.waitForTimeout(200);
 r = await G(q, 'const c = $("se-card"), pa = $("se-paint"), k = pa.getBoundingClientRect(), w = c.getBoundingClientRect(); return {paint:pa.dataset.on, blur:pa.querySelector("svg").style.filter, w:Math.round(k.width), inW:k.left >= w.left && k.right <= w.right + 1, text:pa.querySelector("text").textContent, go:!!$("se-rdgo"), on:$$("se-rd2row").filter(e => e.dataset.on == "1").length, fit:c.scrollWidth <= c.clientWidth + 1, sum:$("se-rd2sum").textContent};');
 ok('the Riddles page shows Juniper\'s painting, twelve answers and (50h) the start button of the last page', r.paint == '1' && !r.blur && r.w > 200 && r.inW && /THANK YOU, KEEPER/.test(r.text) && r.go && r.on == 12 && r.fit && /painted you a picture/.test(r.sum), r);
 await q.evaluate(() => document.querySelector('[data-gp=se-paint]').scrollIntoView()); if (shot) await q.locator('[data-gp=se-wrap]').screenshot({path:shot + '/l5-paint.png'}); if (shot) await q.locator('[data-gp=se-paint]').screenshot({path:shot + '/l5-paint-only.png'});
 await q.keyboard.press('Escape');
 await q.evaluate(() => (b => { b.click(); b.click(); })(document.querySelector('[data-gp=se-again]'))   /* 50h: it asks first */); await q.waitForTimeout(200); await read(q);
 r = await G(q, 'return {S, st};'); ok('"Play the story again" keeps the second book', Object.keys(r.S.rd2).length == 12 && r.st.rd2Open && r.st.rd2 == 12 && !r.S.done && Object.keys(r.S.rd).length == 12, r.st);
 await q.reload(); await q.waitForTimeout(5000); await open(q, F.app); r = await G(q, 'return {S, st, bar:$("se-rdbar").dataset.on, btn:$("se-rd").textContent};');
 ok('after a reload both books are kept and no hunt is running', Object.keys(r.S.rd2).length == 12 && r.st.rd2 == 12 && r.st.rd == 12 && !r.st.hunt && r.bar == '0' && /Last page 0\/3/.test(r.btn) && JSON.stringify(r.S.paid) == JSON.stringify(S1.paid) && JSON.stringify(r.S.secrets) == JSON.stringify(S1.secrets), r.st);
 ok('no page errors', F.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, F.errs.slice(0, 3)); await F.b.close();

 // ================= the phone: finger-sized buttons, the book by taps, a locked place =================
 const mid = {...done, rd:{...rd11, 'vault:roll':1}, rd2:{'attic:mouse':1}};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:mid}}); const z = M.p; await open(z, M.app); await read(z);
 const before = await G(z, 'return JSON.stringify(S);');
 r = await G(z, 'const hs = [...$("se-wrap").querySelectorAll("button")].filter(b => !b.getAttribute("aria-label") && b.getClientRects().length).map(b => [b.textContent.slice(0, 14), Math.round(b.getBoundingClientRect().height), Math.round(b.getBoundingClientRect().right)]); return {hs, min:Math.min(...hs.map(h => h[1])), right:Math.max(...hs.map(h => h[2])), w:innerWidth, wrapW:$("se-wrap").scrollWidth <= $("se-wrap").clientWidth + 1, same:JSON.stringify(S), btn:$("se-rd").textContent};');
 ok('phone: an old save with the second book begun is loaded unchanged; every button under the picture and in the top bar is finger-sized and fits', r.same == before && r.min >= 30 && r.right <= r.w + 1 && r.wrapW && /Second book 1\/12/.test(r.btn), r);
 if (shot) await z.screenshot({path:shot + '/l5-phone.png'});
 await z.tap('[data-gp=se-rd]'); await z.waitForTimeout(200); await read(z);
 r = await G(z, 'const bar = $("se-rdbar").getBoundingClientRect(); return {st, right:bar.right, w:innerWidth, head:$("se-rdbar").textContent};'); ok('phone: the bar of the second book fits', r.st.hunt && r.right <= r.w + 1 && /SECOND BOOK: RIDDLE 2 OF 12/.test(r.head), r);
 await go(z, 'woods'); await z.tap('button[data-sec=eyes]'); await z.waitForTimeout(500); t = await said(z); r = await G(z, 'return st;'); ok('phone: a tap on the right secret solves the riddle', r.rd2 == 2 && /Riddle solved/.test(t), {t, st:r});
 if (shot) await z.screenshot({path:shot + '/l5-phone-hunt.png'});
 await z.evaluate(() => (b => { b.click(); b.click(); })(document.querySelector('[data-gp=se-again]'))   /* 50h: it asks first */); await z.waitForTimeout(200); await read(z);
 await z.tap('[data-gp=se-rd]'); await z.waitForTimeout(200); await read(z); await z.tap('[data-gp=se-rdhint]'); await z.waitForTimeout(100);
 r = await G(z, 'return st;'); ok('phone: in a new story "Which place?" says the place is still locked', r.hunt && /Crystal Cave/.test(r.talk) && /still locked in this story/.test(r.talk), r); await read(z);
 await z.tap('[data-gp=se-help]'); await z.waitForTimeout(500); await z.tap('[data-gp=se-tab3]'); await z.waitForTimeout(250);
 r = await G(z, 'const c = $("se-card"), k = $("se-paint").getBoundingClientRect(); return {fit:c.scrollWidth <= c.clientWidth + 1, tab:c.dataset.tab, on:$$("se-rd2row").filter(e => e.dataset.on == "1").length, pIn:k.right <= innerWidth + 1 && k.left >= 0, paint:$("se-paint").dataset.on};'); ok('phone: the Riddles page with the second book and the hidden painting fits', r.fit && r.tab == '3' && r.on == 2 && r.pIn && r.paint == '0', r);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, M.errs.slice(0, 3)); await M.b.close();
 // ================= a broken field; a story that is not finished =================
 const N = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:{...done, rd:{...rd11, 'vault:roll':1}, rd2:'x'}}}); await open(N.p, N.app);
 r = await G(N.p, 'return {S, st, hs:[...$("se-wrap").querySelectorAll("button")].filter(b => !b.getAttribute("aria-label") && b.getClientRects().length).map(b => b.style.minHeight).filter(Boolean).length};'); ok('a second-book field that is not a list is ignored; everything else is kept; on a computer the buttons are as they were', !r.S.rd2 && r.st.rd2 == 0 && r.st.rd2Open && r.st.rd == 12 && r.S.done && r.S.r2.attic == 1 && r.S.secrets['attic:mouse'] == 1 && !r.st.hold && r.hs == 0, r.st);
 await N.b.close();
 const K = await L.start({ctx:{viewport:{width:1366,height:800}}}); await open(K.p, K.app); await read(K.p);
 r = await G(K.p, 'return {btn:!!$("se-rd"), st};'); ok('a new story has no riddle button and no second book', !r.btn && !r.st.rd2Open && r.st.rd2 == 0, r.st);
 await click(K.p, 'button[data-sec=mouse]'); await K.p.waitForTimeout(300); r = await G(K.p, 'return {S, st};'); ok('a new story: a secret is found exactly as before', r.S.secrets['attic:mouse'] == 1 && !r.S.rd2 && /SECRET FOUND/.test(r.st.talk), r.st);
 ok('no page errors in a new story', K.errs.filter(e => !/Failed to load resource/.test(e)).length == 0, K.errs.slice(0, 3)); await K.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
