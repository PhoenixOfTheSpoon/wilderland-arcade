// Games Polish, lap 1: Secrets (39x). Drawn pictures, a visible clock, puzzles that fit a phone, Escape and Space rules, the ending cannot be lost, saves are kept, journal and stamps, reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const src = fs.readFileSync(__dirname + '/../games-secrets.js', 'utf8');
 ok('no emoji or symbol characters in the Secrets code', !/[^\x00-\x7F]/.test(src), (src.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const base = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 const open = async (q, a) => { await q.evaluate(a + '.open("secrets")'); await q.waitForTimeout(1500); };
 const G = (q, s) => q.evaluate('(()=>{ const s = window.Arcade._secrets, S = s && s.get(), st = s && s.st(), $ = x => document.querySelector("[data-gp=" + x + "]"), $$ = x => [...document.querySelectorAll("[data-gp=" + x + "]")]; ' + s + ' })()');
 const click = (q, sel) => q.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
 const key = (q, k, repeat) => q.evaluate(([k, r]) => { document.body.dispatchEvent(new KeyboardEvent('keydown', {key:k, bubbles:true, cancelable:true, repeat:!!r})); }, [k, repeat]);
 const shot = process.argv[2];
 await open(p, app);
 let r = await G(p, 'const w = $("se-wrap").getBoundingClientRect(), h = $("se-wrap").parentElement.getBoundingClientRect(); return {st, off:Math.abs((w.left + w.width/2) - (h.left + h.width/2)), count:$("se-count").textContent, emoji:/[^\\x00-\\x7F\\u2018-\\u201d]/.test($("se-wrap").textContent)};');
 ok('opens on the attic with the first line of the story, centred, no symbols on screen', r.st.view == 0 && r.st.lines == 2 && /Juniper/.test(r.st.talk) && /Space/.test(r.st.talk) && r.off < 2 && /0\/15 secrets/.test(r.count) && !r.emoji, r);
 await key(p, ' ', true); r = await G(p, 'return st;'); ok('a held Space does not read on', r.lines == 2, r);
 await key(p, ' '); r = await G(p, 'return st;'); ok('one Space reads one line on', r.lines == 1, r);
 await click(p, '[data-gp=se-help]'); r = await G(p, 'return {st, txt:$("se-card").textContent.slice(0, 1500), places:$$("se-place").length, on:$$("se-stamp").filter(e => e.dataset.on == "1").length, sum:$("se-sum").textContent};');
 ok('How to play opens the card: rules, the journal with six places, no stamps yet', r.st.card && /How to play/.test(r.txt) && /dashed circle/.test(r.txt) && /Escape closes/.test(r.txt) && r.places == 6 && r.on == 0 && /^0 of 6 stamps/.test(r.sum), r);
 await key(p, ' '); r = await G(p, 'return st;'); ok('Space under the card only closes the card', !r.card && r.lines == 1, r);
 await click(p, '[data-gp=se-help]'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await G(p, 'return s ? st : null;'); ok('Escape closes the card, not the game', r && !r.card, r);
 await key(p, ' '); await key(p, ' '); // intro read
 await p.evaluate(() => [...document.querySelectorAll('button[aria-label=look]')].find(x => x.style.border.includes('dashed')).click()); await p.waitForTimeout(200);
 r = await G(p, 'return st;'); ok('the dashed circle opens the trunk lock', r.modal, r);
 await key(p, ' '); await p.keyboard.press('Escape'); await p.waitForTimeout(200); r = await G(p, 'return s ? st : null;'); ok('Escape closes a puzzle and the game stays open (it used to close the game)', r && !r.modal, r);
 const tix0 = await p.evaluate(app + '.P.tickets');
 await p.evaluate(() => window.Arcade._secrets.puz('attic')); for (const [i, n] of [[1,3],[2,7],[3,5]]) for (let k = 0; k < n; k++) await click(p, '[aria-label="up ' + i + '"]'); await p.waitForTimeout(500);
 r = await G(p, 'return {S, st};'); const tix1 = await p.evaluate(app + '.P.tickets');
 ok('3, 7, 5 on the lock opens the trunk: key in the bag, the woods open, tickets paid once', r.S.solved.attic && r.S.items.includes('key') && r.S.ch == 1 && !r.st.modal && tix1 - tix0 >= 120 && /You got|trunk creaks/.test(r.st.talk), {r, d:tix1 - tix0});
 await p.evaluate(() => window.Arcade._secrets.view(0));
 await click(p, '[data-sec=mouse]'); r = await G(p, 'return {S, st, marks:$$("se-mark").length, fx:[...document.querySelectorAll("[data-gp=se-wrap] div")].filter(d => d.style.borderRadius == "50%" && d.style.width == "8px").length};');
 ok('a found secret is counted, gets a gold star and sparks', r.S.secrets['attic:mouse'] == 1 && /SECRET FOUND! \(1 of 15\)/.test(r.st.talk) && r.marks == 1 && r.fx == 9, r);
 const tix2 = await p.evaluate(app + '.P.tickets'); await click(p, '[data-sec=mouse]'); r = await G(p, 'return {n:Object.keys(S.secrets).length, st};'); ok('the same secret again is only read again', r.n == 1 && /tiny mouse/.test(r.st.talk) && (await p.evaluate(app + '.P.tickets')) == tix2, r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(700); await click(p, '[data-sec=initial]'); r = await G(p, 'return {fx:[...document.querySelectorAll("[data-gp=se-wrap] div")].filter(d => d.style.borderRadius == "50%" && d.style.width == "8px").length, n:Object.keys(S.secrets).length};'); ok('Animations off: no sparks', r.fx == 0 && r.n == 2, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 await click(p, '[data-sec=yoyo]'); for (let i = 0; i < 2; i++) await key(p, ' '); r = await G(p, 'return st;'); ok('all secrets of a solved place: its stamp is earned and said', r.stamps == 1 && /new stamp/.test(r.talk), r);
 if (shot) await p.screenshot({path:shot + '-attic.png'});
 await click(p, '[data-gp=se-help]'); r = await G(p, 'return {on:$$("se-stamp").filter(e => e.dataset.on == "1").length, notes:$$("se-note").length, sum:$("se-sum").textContent};'); ok('the journal shows the stamp and the three secrets to read again', r.on == 1 && r.notes == 3 && /^1 of 6 stamps/.test(r.sum), r);
 if (shot) await p.screenshot({path:shot + '-card.png'}); await click(p, '[data-gp=se-ok]');
 // the clock can be seen while it is set
 await p.evaluate(() => window.Arcade._secrets.puz('tower')); r = await G(p, 'return {pics:$("se-clock").querySelectorAll("svg > g").length, lbl:$("se-clocklbl").textContent};'); ok('the clock puzzle shows the clock face with its 12 drawn pictures', r.pics == 12 && /Little hand: the sun\. Big hand: the sun\./.test(r.lbl), r);
 if (shot) await p.screenshot({path:shot + '-clock.png'});
 for (let i = 0; i < 9; i++) await click(p, '[data-gp=se-hh]'); for (let i = 0; i < 6; i++) await click(p, '[data-gp=se-mm]'); r = await G(p, 'return $("se-clocklbl").textContent;'); await p.waitForTimeout(800);
 let r2 = await G(p, 'return S;'); ok('little hand on the moon, big hand on the fox: the clock tower is solved', /the moon\. Big hand: the fox/.test(r) && r2.solved.tower == 1, {r, s:r2.solved});
 for (const id of ['woods', 'library']) await p.evaluate(i => window.Arcade._secrets.solve(i), id);
 await p.evaluate(() => window.Arcade._secrets.puz('cave')); for (let i = 0; i < 5; i++) { await click(p, '[data-gp=se-step]'); await p.waitForTimeout(60); } await p.waitForTimeout(700); r = await G(p, 'return S.solved;'); ok('Help me solves the mirrors one step at a time', r.cave == 1, r);
 await p.evaluate(() => { const s = window.Arcade._secrets; s.view(5); s.puz('vault'); }); if (shot) await p.screenshot({path:shot + '-slide.png'});
 for (let i = 0; i < 40; i++) { if (!(await click(p, '[data-gp=se-step]'))) break; await p.waitForTimeout(30); } await p.waitForTimeout(800);
 r = await G(p, 'return {S, st};'); ok('Help me solves the stone door; the ending waits behind the text', r.S.solved.vault == 1 && !r.S.done && r.st.lines >= 1, {d:r.S.done, st:r.st});
 await p.evaluate(() => [...document.querySelectorAll('button[aria-label=look]')].find(x => x.style.border.includes('dashed')).click()); r = await G(p, 'return {S, st};');
 ok('looking at something before the last line no longer loses the ending', r.S.done === true && r.S.paid.finale == 1, {d:r.S.done, st:r.st});
 const before = await G(p, 'return S;'); const tix3 = await p.evaluate(app + '.P.tickets');
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); r = await G(p, 'return {S, st};'); const tix4 = await p.evaluate(app + '.P.tickets');
 ok('after a reload everything is still there and nothing is paid twice', JSON.stringify(r.S.solved) == JSON.stringify(before.solved) && JSON.stringify(r.S.secrets) == JSON.stringify(before.secrets) && r.S.done && r.S.items.length == 6 && tix4 == tix3 && r.st.stamps == 1, {S:r.S, d:tix4 - tix3});
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 3)); await b.close();

 // a story saved with the last puzzle solved but no ending (the old bug) gets its ending
 const lost = {v:1, ch:5, items:['key','map','feather','crystal','page','gear','heart'], secrets:{'attic:mouse':1}, solved:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, paid:{p_attic:1, p_woods:1, p_cave:1, p_library:1, p_tower:1, p_vault:1, 's_attic:mouse':1}, intro:{attic:1, woods:1, cave:1, library:1, tower:1, vault:1}, hints:{}, clk:{h:9, m:30}, done:false};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{...base, secrets:lost}}); const q = M.p; await open(q, M.app);
 r = await G(q, 'return {S, st};'); ok('phone: an old save that lost its ending gets it when the game opens, and keeps the rest', r.S.done === true && r.S.paid.finale == 1 && r.S.solved.vault == 1 && r.S.secrets['attic:mouse'] == 1 && /Juniper smiles/.test(r.st.talk) && /tap/.test(r.st.talk), r);
 for (const id of ['attic', 'woods', 'cave', 'library', 'tower', 'vault']) { await q.evaluate(() => [...document.querySelectorAll('button')].find(x => /Play the story again/.test(x.textContent)) && 0); }
 await q.evaluate(() => { const bt = [...document.querySelectorAll('button')].find(x => /Play the story again/.test(x.textContent)); bt.click(); bt.click(); }); await q.waitForTimeout(200);
 r = await G(q, 'return S;'); ok('phone: Play the story again keeps the secrets and what was paid', Object.keys(r.solved).length == 0 && r.secrets['attic:mouse'] == 1 && r.paid.finale == 1, r);
 for (const id of ['vault', 'cave', 'tower', 'attic', 'woods', 'library']) { await q.evaluate(i => window.Arcade._secrets.puz(i), id); await q.waitForTimeout(250);
   r = await G(q, 'const w = $("se-wrap").getBoundingClientRect(), m = $("se-modal"), c = $("se-close").getBoundingClientRect(), bx = [...m.querySelectorAll("[data-gp=se-slide],[data-gp=se-beam],[data-gp=se-clock]")].map(e => e.getBoundingClientRect())[0]; return {w:[w.left, w.right, w.top, w.bottom].map(Math.round), fitW:m.scrollWidth <= m.clientWidth + 1, fitH:m.scrollHeight <= m.clientHeight + 1, close:[Math.round(c.left), Math.round(c.right), Math.round(c.bottom)], box:bx ? [Math.round(bx.left), Math.round(bx.right)] : null, iw:innerWidth};');
   ok('phone: the ' + id + ' puzzle fits inside the game with its Close button', r.fitW && r.fitH && r.close[0] >= r.w[0] && r.close[1] <= r.w[1] && r.close[2] <= r.w[3] && (!r.box || (r.box[0] >= r.w[0] && r.box[1] <= r.w[1])) && r.w[1] <= r.iw, r);
   if (shot && (id == 'vault' || id == 'cave')) await q.screenshot({path:shot + '-phone-' + id + '.png'});
   await click(q, '[data-gp=se-close]'); }
 r = await G(q, 'const bs = [...document.querySelectorAll("button[data-sec]")].filter(e => e.dataset.sec).map(e => Math.round(e.getBoundingClientRect().width)); return {bs, marks:$$("se-mark").length};'); ok('phone: every secret in the attic is at least 26 px wide to tap, the found one has its star', r.bs.length == 3 && Math.min(...r.bs) >= 26 && r.marks == 1, r);
 await q.tap('[data-gp=se-help]'); await q.waitForTimeout(150); r = await G(q, 'const c = $("se-card"); return {txt:c.textContent.slice(0, 1300), fitW:c.scrollWidth <= c.clientWidth + 1, st};'); ok('phone: the card opens by tap, fits, and says tap', r.st.card && /Tap things/.test(r.txt) && /Tap the text/.test(r.txt) && !/Escape/.test(r.txt) && r.fitW, r);
 if (shot) await q.screenshot({path:shot + '-phone-card.png'});
 await q.evaluate(() => document.querySelector('[data-gp=se-ok]').scrollIntoView()); await q.tap('[data-gp=se-ok]'); r = await G(q, 'return st;'); ok('phone: Got it closes the card', !r.card, r);
 const e2 = M.errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 3)); await M.b.close();

 // saves that are odd or cannot be read
 const O = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:{ch:'x', solved:{attic:1}, secrets:{'attic:mouse':1}, paid:{p_attic:1, 's_attic:mouse':1}, items:'none', clk:{h:99}, song:[9], extra:7}}}); await open(O.p, O.app);
 r = await G(O.p, 'return {S, st};'); ok('a save with broken parts keeps every part that can be read (it used to start from nothing)', r.S.solved.attic == 1 && r.S.secrets['attic:mouse'] == 1 && r.S.paid.p_attic == 1 && r.S.ch == 1 && r.S.items.join() == 'key' && r.S.clk.h == 12 && !r.S.song && r.S.extra == 7 && !r.st.hold, r);
 const e3 = O.errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors (odd save)', e3.length == 0, e3.slice(0, 3)); await O.b.close();
 const X = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{...base, secrets:'junk'}}); await open(X.p, X.app);
 r = await G(X.p, 'return st;'); await click(X.p, '[data-gp=se-hint]'); await X.p.evaluate(X.app + '.closeAll && 0'); const kept = await X.p.evaluate(X.app + '.P.secrets');
 ok('a stored value that is not a save is left as it is until something new is earned', r.hold === true && kept === 'junk', {r, kept});
 await click(X.p, '[data-sec=mouse]'); await X.p.waitForTimeout(200); const now = await X.p.evaluate(X.app + '.P.secrets'); ok('and the first new secret is saved', now && now.v == 1 && now.secrets['attic:mouse'] == 1, now);
 await X.b.close();
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); })();
