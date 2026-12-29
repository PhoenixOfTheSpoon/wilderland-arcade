// Games Polish, lap 4: Word Woods (46i). Medals for the four games worked out from records that already exist (no medal is stored), the Medals page of
// the card, the Ribbon marker for 6 medal points, the medal on the start and end screens, B as a keyboard pause, saves after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.words(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.evaluate(a+`.open('words')`); await q.waitForTimeout(1500); await q.evaluate(() => { document.querySelectorAll('.wlq-ov').forEach(e => e.remove()); const x = [...document.querySelectorAll('button')].find(e => /^Let.s play/.test(e.textContent.trim())); if (x) x.click(); }); await q.waitForTimeout(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=ww-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/460}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ww-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=ww-ok]').getBoundingClientRect(), rb = c.querySelector('[data-rib]'), mp = c.querySelector('[data-gp=ww-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), tabY:new Set([...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top))).size,
     meds:[...c.querySelectorAll('[data-med]')].map(e => e.dataset.lv).join(), pts:mp ? mp.dataset.v : null, rib:rb ? rb.dataset.rib + rb.dataset.on : null, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), ring:(c.querySelector('[data-kb="1"]') || {dataset:{}}).dataset.fid || ''}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=ww-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['words'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned, (${a}.P.hi||{}).words || 0, ((${a}.P.stats||{}).wordsFound) || 0, ((${a}.P.plays||{}).words) || 0])`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-words-rec'));
 const pic = async (q, B, n) => { if (shot) { await q.waitForTimeout(150); await q.screenshot({path:shot.replace('.png', '-' + n + '.png'), clip:clip(B)}); } };
 const finish = (q, keep) => mk(q)(`let n = 0; for (const x of g.words) { if (x.f) continue; if (${keep || 0} && g.words.filter(y => !y.f).length - n <= ${keep || 0}) break; h.hit({x:x.x0, y:x.y0}, {x:x.x0 + x.dx*(x.wd.length-1), y:x.y0 + x.dy*(x.wd.length-1)}); n++; } return n`);
 const endTimed = async q => { await mk(q)('h.set({timeLeft:.05}); return 1'); await q.waitForTimeout(1500); if (await mk(q)('return g.quiz')) { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await q.waitForTimeout(500); } };
 const src = fs.readFileSync('games-more3.js', 'utf8'), blk = src.slice(src.indexOf("A.register('words'"), src.indexOf("A.register('pipes'"));
 ok('no emoji or symbol characters in the Word Woods code', !/[^\x00-\x7F]/.test(blk.slice(0, blk.lastIndexOf('}});'))), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const OLD = JSON.stringify({bs:1400, br:2, w:45, rc:3, g:3, tg:0, j:['FOX'], pk:'berry'});
 await p.evaluate(s => localStorage.setItem('wl-words-rec', s), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), x, z, m0, t0;
 ok('a record file from before this build loads unchanged, is not rewritten on opening and holds no medal yet', r.rec.bs == 1400 && r.look == 'berry' && (await raw(p)) == OLD && r.med.join() == '0,0,0,0' && r.mPts == 0, [r.rec, r.med]);
 ok('the start screen names the next medal of the timed game', r.mNext[0] == 'Next: Bronze medal at 1,500 points.', r.mNext);
 await pic(p, B, 1);
 await p.keyboard.press('h'); await p.waitForTimeout(200); z = await card(p);
 ok('the card has four tabs on one line, How to play still has six markers and fits', z && z.tabs == '1,0,0,0,0' && z.tabY == 1 && z.sks == 'leaf1,berry1,lake0,gold0,lantern0,fern0' && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && z.okVis && / or B,/.test(z.txt), z && [z.tabs, z.tabY, z.sks, z.sh, z.ch]);
 await pic(p, B, 2);
 await p.click('[data-tab="3"]'); await p.waitForTimeout(200); z = await card(p);
 ok('the Medals page: four rows with no medal, 0 points, the Ribbon closed, plain letters, it fits', z && z.tabs == '0,0,0,1,0' && z.meds == '0,0,0,0' && z.pts == '0' && z.rib == '00' && z.ascii && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && z.okVis && /Bronze 1,500 \/ Silver 4,000 \/ Gold 8,000 points/.test(z.txt) && /Bronze 8:00 \/ Silver 5:00 \/ Gold 3:00 or less/.test(z.txt) && /pay no points and no tickets/.test(z.txt), z);
 await pic(p, B, 3);
 await p.click('[data-rib]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('the closed Ribbon cannot be put on', r.look == 'berry' && (await raw(p)) == OLD, r.look);
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); z = await card(p); ok('Tab walks the four tabs, skips the closed Ribbon and reaches Got it', z.ring == 'ok', z.ring);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'words');
 // the keyboard pause
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space starts a timed game as before', r.st == 'play' && !r.calm && !r.trail && !r.hunt && r.words.length == 6 && r.timeLeft > 118, [r.st, r.timeLeft]);
 await p.keyboard.press('b'); r = await H('return g'); t0 = r.timeLeft; await H('h.sim(2); return 1'); r = await H('return g'); ok('B pauses and the clock waits', r.paused && Math.abs(r.timeLeft - t0) < .01, [r.paused, r.timeLeft - t0]);
 await pic(p, B, 4);
 await p.keyboard.press('b'); r = await H('return g'); ok('B goes on and marks nothing', !r.paused && !r.anchor && r.found.length == 0 && r.st == 'play', [r.paused, r.anchor]);
 await p.keyboard.press('B'); r = await H('return g'); ok('capital B pauses too', r.paused); await H('h.sim(.5); return 1'); await p.keyboard.press(' '); r = await H('return g'); ok('Space goes on as before', !r.paused && !r.anchor);
 // a medal in play
 await H('h.set({score:1490}); return 1'); x = (await H('return g')).words[0]; await H(`h.hit({x:${x.x0},y:${x.y0}},{x:${x.x0 + x.dx*(x.wd.length-1)},y:${x.y0 + x.dy*(x.wd.length-1)}}); return 1`); r = await H('return g');
 ok('a word pays 20 a letter plus the seconds left, as before', r.score - 1490 >= x.wd.length*20 + 100 && r.score - 1490 <= x.wd.length*20 + 121, [r.score, x.wd]);
 await finish(p); r = await H('return g');
 ok('a cleared page banks the score: the Bronze medal of the timed game is said once', r.rec.bs == r.score && r.score >= 1500 && r.med[0] == 1 && r.gotMed == 1 && r.bq.concat([r.ban]).filter(q => /BRONZE MEDAL: TIMED GAME/.test(q)).length == 1 && r.mPts == 1 && !r.ribNew && r.look == 'berry', [r.rec.bs, r.med, r.gotMed, r.bq, r.ban]);
 await H('h.sim(1.2); return 1'); await pic(p, B, 5); await finish(p); r = await H('return g'); ok('the next cleared page does not say Bronze again (it may reach Silver)', r.bq.concat([r.ban]).filter(q => /BRONZE MEDAL/.test(q || '')).length <= 1 && r.gotMed == r.med[0] && r.med[0] == (r.score >= 4000 ? 2 : 1), [r.bq, r.ban, r.med]);
 z = await H('return h.snapNow()'); ok('the snapshot has the old nine fields only', z && Object.keys(z).sort().join() == 'N,found,grid,round,score,timeLeft,v,wf,words', z && Object.keys(z));
 await H('h.sim(1.2); return 1'); await endTimed(p); r = await H('return g'); ok('the game ends as before', r.st == 'over' && r.rec.g == 4 && r.gotMed == r.med[0], [r.st, r.rec.g]);
 await H('h.sim(.8); return 1'); await pic(p, B, 6);
 ok('no medal is stored: the record file gained no medal field', Object.keys(JSON.parse(await raw(p))).every(k => /^(bs|br|w|rc|g|tg|j|pk|tb|tn|tw|qw|qp|hg|hw|hb[0-4])$/.test(k)), Object.keys(JSON.parse(await raw(p))));
 // limits
 z = await H(`const out = []; const T = (o, i) => { h.set({rec:o}); return h.gp().med[i]; };
   out.push(T({bs:3999}, 0), T({bs:4000}, 0), T({bs:7999}, 0), T({bs:8000}, 0), T({qp:1}, 1), T({qp:2}, 1), T({qp:6}, 1), T({qp:15}, 1), T({tb:4801}, 2), T({tb:4800}, 2), T({tb:3001}, 2), T({tb:3000}, 2), T({tb:1801}, 2), T({tb:1800}, 2),
     T({hb0:5000}, 3), T({hb1:900, hb2:900, hb3:900}, 3), T({hb4:1201}, 3), T({hb0:1200}, 3), T({hb4:1200}, 3)); return out.join()`);
 ok('the limits: 1,500 / 4,000 / 8,000 points, 2 / 6 / 15 pages, 8:00 / 5:00 / 3:00, 1 theme / all 5 / all 5 in 2:00', z == '1,2,2,3,0,1,2,3,0,1,1,2,2,3,1,1,2,2,3', z);
 r = await H('return g'); ok('twelve medal points in all', r.mPts == 12 && r.med.join() == '3,3,3,3' && r.mNext.every(q => q == 'Gold medal held.'), [r.mPts, r.mNext]);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // old bests count: a rich old file, a fresh page
 const RICH = JSON.stringify({bs:4200, br:4, w:160, rc:9, g:12, tg:4, tb:2950, tn:1, tw:50, qw:20, qp:1, hg:1, hw:6, hb0:700, j:['FOX','OWL'], pk:'lake'});
 await p.evaluate(s => localStorage.setItem('wl-words-rec', s), RICH); await p.reload(); await p.waitForTimeout(5500); await open(p, app); B = await box(p); r = await H('return g');
 ok('old bests count at once: silver, none, silver, bronze = 5 points; nothing is rewritten and the marker stays', r.med.join() == '2,0,2,1' && r.mPts == 5 && r.look == 'lake' && (await raw(p)) == RICH && r.gotMed == 0, [r.med, r.mPts, r.look]);
 await pic(p, B, 7); m0 = await money(p, app);
 await p.keyboard.press('q'); await p.waitForTimeout(150); r = await H('return g'); ok('Q starts a quiet walk', r.st == 'play' && r.calm); await p.keyboard.press('b'); r = await H('return g'); ok('B does nothing in a quiet walk (no clock)', !r.paused && r.st == 'play');
 await finish(p); r = await H('return g');
 ok('the second cleared page of all walks: the Bronze walk medal is the sixth point, the Ribbon is earned and put on', r.rec.qp == 2 && r.med[1] == 1 && r.mPts == 6 && r.gotMed == 1 && r.ribNew && r.look == 'ribbon' && r.rec.pk == 'ribbon' && r.bq.concat([r.ban]).some(q => /BRONZE MEDAL: QUIET WALK/.test(q || '')) && r.bq.concat([r.ban]).some(q => /NEW MARKER: RIBBON/.test(q || '')), [r.rec, r.med, r.mPts, r.look, r.bq, r.ban]);
 await H('h.sim(1.2); return 1'); x = (await H('return g')).words[0]; await H(`h.hit({x:${x.x0},y:${x.y0}},{x:${x.x0 + x.dx*(x.wd.length-1)},y:${x.y0 + x.dy*(x.wd.length-1)}}); return 1`); await pic(p, B, 8);
 await p.keyboard.press('f'); await H('h.sim(.8); return 1'); r = await H('return g'); ok('the walk ends as before and its end screen has the new medal', r.st == 'over' && r.calm && r.gotMed == 1 && r.ribNew); await pic(p, B, 9);
 ok('a medal and the Ribbon pay no tickets, no score, no stat and no play', (await money(p, app)) == m0 && (await saved(p, app)) == 'null', [await money(p, app), m0]);
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-tab="3"]'); await p.waitForTimeout(200); z = await card(p);
 ok('the Medals page shows them: 6 points, the Ribbon on, it fits', z && z.meds == '2,1,2,1' && z.pts == '6' && z.rib == '11' && z.sh <= z.ch + 1 && z.sw <= z.cw + 1 && z.okVis && /Best time: 4:55\.0/.test(z.txt) && /Next: Gold medal at 8,000 points/.test(z.txt), z);
 await pic(p, B, 10);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); await p.click('[data-sk="lake"]'); await p.waitForTimeout(200); r = await H('return g'); ok('another marker can be put on again', r.look == 'lake');
 await p.click('[data-tab="3"]'); await p.waitForTimeout(200); z = await card(p); ok('  and the Ribbon button says it is off', z.rib == '10', z.rib);
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); z = await card(p); ok('Tab reaches the open Ribbon', z.ring == 'rib', z.ring);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); z = await card(p); r = await H('return g'); ok('Enter puts it on, the card and the ring stay', z && z.rib == '11' && z.ring == 'rib' && r.look == 'ribbon' && z.tabs == '0,0,0,1,0', z && [z.rib, z.ring, r.look]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // the fern stays on when it is earned in the same moment as the Ribbon
 await H(`h.set({rec:{hb0:0, qp:1, pk:'berry', hb1:500, hb2:500, hb3:500, hb4:500}, overT:0}); return 1`);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('wl-words-rec')); delete o.hb0; localStorage.setItem('wl-words-rec', JSON.stringify(o)); }); await open(p, app); B = await box(p); r = await H('return g');
 ok('four themes done: 5 points, the Berry on', r.med.join() == '2,0,2,1' && r.mPts == 5 && r.look == 'berry', [r.med, r.mPts, r.look]);
 await H('h.huntGo(0); return 1'); await H('h.set({tT:30}); return 1'); await finish(p); r = await H('return g');
 ok('the fifth theme earns the Fern and gold in the hidden list: the Fern is put on, the Ribbon waits on the Medals page', r.tWon && r.tSk == 'Fern' && r.look == 'fern' && r.med[3] == 3 && r.gotMed == 3 && r.ribNew && r.mPts == 7, [r.tSk, r.look, r.med, r.gotMed, r.ribNew]);
 await H('h.sim(.8); return 1'); await pic(p, B, 11);
 // a saved timed game and the records after a reload
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.click('[data-tab="3"]'); await p.waitForTimeout(150); await p.click('[data-rib]'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 r = await H('return g'); await p.mouse.click(...at(B, r.btns.find(q => q.k == 'timed').x + 40, r.btns.find(q => q.k == 'timed').y + 19)); await p.waitForTimeout(200); r = await H('return g'); ok('Timed game starts the timed game as before', r.st == 'play' && !r.hunt && r.timeLeft > 118 && r.look == 'ribbon', [r.st, r.look]);
 x = r.words[0]; await H(`h.hit({x:${x.x0},y:${x.y0}},{x:${x.x0 + x.dx*(x.wd.length-1)},y:${x.y0 + x.dy*(x.wd.length-1)}}); return 1`); await pic(p, B, 12); r = await H('return g'); z = r.score;
 await p.keyboard.press('b'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload the game paused with B waits with its score; medals, points and the Ribbon are there', r.st == 'ready' && r.resumed && r.score == z && r.found.length == 1 && r.med.join() == '2,0,2,3' && r.mPts == 7 && r.look == 'ribbon' && r.rec.pk == 'ribbon', [r.st, r.resumed, r.score, z, r.med, r.look]);
 await pic(p, B, 13); await p.keyboard.press(' '); r = await H('return g'); ok('Space goes on with the saved game', r.st == 'play' && !r.resumed && r.found.length == 1 && !r.paused);
 ok('no page errors on the computer', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(s => localStorage.setItem('wl-words-rec', s), RICH);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: the start screen with the medal, four buttons on the board', r.st == 'ready' && r.touch && r.med.join() == '2,0,2,1' && r.btns.length == 5 && B.w <= 391, [r.med, B.w]);
 await pic(q, B, 14); await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(300); z = await card(q); ok('phone: How to play opens, four tabs on one line, no key named', z && z.tabs == '1,0,0,0,0' && z.tabY == 1 && !/ or B/.test(z.txt) && z.sw <= z.cw + 1, z && [z.tabs, z.tabY, z.sw, z.cw]);
 await q.tap('[data-tab="3"]'); await q.waitForTimeout(300); z = await card(q); ok('phone: the Medals page fits the width and Got it can be reached', z && z.tabs == '0,0,0,1,0' && z.meds == '2,0,2,1' && z.pts == '5' && z.rib == '00' && z.sw <= z.cw + 1 && z.sh <= z.ch + 1, z && [z.meds, z.pts, z.sw, z.cw, z.sh, z.ch]);
 await pic(q, B, 15); await q.tap('[data-gp=ww-ok]'); await q.waitForTimeout(250); ok('phone: Got it closes the card', !(await hasCard(q)));
 await q.touchscreen.tap(...at(B, 230, 40)); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap starts the timed game', r.st == 'play' && r.words.length == 6);
 await q.touchscreen.tap(...at(B, 333, 21)); r = await HM('return g'); ok('phone: the round button pauses as before', r.paused);
 ok('no page errors on the phone', M.errs.filter(e => !/Failed to load/.test(e)).length == 0, M.errs.slice(0, 3));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
