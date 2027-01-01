// Games Polish, lap 1: Memory Match (39m). Drawn cards and table, keys, How to play card, feel, records, card backs, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.memory, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2]; let r;
 const open = async (q, a) => { await q.evaluate(a+`.open('memory')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=mm-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const clickCard = (q, i) => q.evaluate(i => document.querySelector('[data-gp=mm-card][data-i="'+i+'"]').click(), i);
 const cardEl = (q, i) => q.evaluate(i => { const c = document.querySelector('[data-gp=mm-card][data-i="'+i+'"]'); return {o:!!c.dataset.o, tf:c.firstChild.style.transform, tick:c.querySelector('svg') && c.firstChild.lastChild.lastChild.style.display, ring:c.style.boxShadow, front:c.firstChild.lastChild.querySelectorAll('svg').length, txt:c.firstChild.lastChild.textContent}; }, i);
 const pairOf = (deck, v) => deck.map((x, i) => x == v ? i : -1).filter(i => i >= 0);
 const freePairs = async q => { const g = await mk(q)('return g'); const op = await q.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => !!c.dataset.o)); const vs = [...new Set(g.deck)].filter(v => pairOf(g.deck, v).every(i => !op[i])); return vs.map(v => pairOf(g.deck, v)); };
 const scr = q => q.evaluate(() => { const s = document.querySelector('[data-gp=mm-screen]'); return s ? s.textContent : null; });
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-memory-rec'));
 const snapOf = q => q.evaluate(() => { try { const s = JSON.parse(localStorage.getItem('wl-arcade-v1')).saves; const v = s && s.memory; return v == null ? null : (typeof v == 'string' ? v : JSON.stringify(v)); } catch(e) { return 'ERR ' + e.message; } });
 // the code itself
 const src = fs.readFileSync(__dirname + '/../games-board.js', 'utf8'); const blk = src.slice(src.indexOf("A.register('memory'"), src.indexOf("A.register('2048'"));
 ok('no emoji or symbol characters in the block', blk.length > 5000 && !/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/u.test(blk), blk.match(/\p{Extended_Pictographic}|[\u25A0-\u27BF\u2190-\u21FF]/gu));
 await open(p, app); let B = await box(p);
 r = await H('return g'); const s0 = await scr(p);
 ok('opens on its own start screen, centred', r.st == 'ready' && /MEMORY MATCH/.test(s0) && /Deal cards/.test(s0) && /How to play/.test(s0) && Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, {r:r.st, s0, B});
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip:clip(B)});
 // the card
 await p.click('[data-gp=help]'); await p.waitForTimeout(200);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, pics:c.querySelectorAll('[data-gp=mm-pics] svg').length, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.ok).join(), pss:[...c.querySelectorAll('[data-ps]')].map(e => e.dataset.ps + e.dataset.ok).join(), emoji:/\p{Extended_Pictographic}/u.test(k.textContent)}; });
 ok('How to play opens: rules, ten drawn pictures, records, four card backs (three locked)', r && /How to play/.test(r.txt) && /Flip\./.test(r.txt) && /Score\./.test(r.txt) && /Perfect\./.test(r.txt) && r.pics == 10 && r.sks == 'plain1,fern0,acorn0,star0,trail0,crown0,medal0' /* 43w: a fifth back, earned on the Long Trail; 45m: a sixth, the Crown; 49x: a seventh, the Medal */ && r.pss == 'forest1,camp0,crit0' && /tables cleared 0/.test(r.txt) && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.evaluate(() => document.querySelector('[data-sk=fern]').click()); r = await H('return g'); await p.evaluate(() => document.querySelector('[data-ps=camp]').click()); r = await H('return g'); ok('a locked card back or picture set cannot be picked', r.look == 'plain' && r.rec.sk == 'plain' && r.pics == 'forest' && r.rec.ps == 'forest', r.rec);
 await p.keyboard.press('Space'); await p.waitForTimeout(150); r = await H('return g'); ok('Space under the card only closes the card (no deal)', !r.help && r.st == 'ready', r);
 await p.click('[data-gp=help]'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({card:!!document.querySelector('[data-gp=card]'), game:!!(window.Arcade._dbg.memory)})); ok('Escape leaves the card first, the game stays open', !r.card && r.game, r);
 // deal by Space
 await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g');
 const hud = q => q.evaluate(() => ['pairs','moves','misses','time'].map(k => document.querySelector('[data-gp=mm-'+k+']').textContent).join(' | '));
 ok('Space deals 16 cards (Normal), all face down, each back is drawn', r.st == 'play' && r.NP == 8 && r.deck.length == 16 && await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].every(c => !c.dataset.o && c.firstChild.firstChild.querySelector('svg path'))), r);
 ok('the top line shows pairs, moves, misses and time', /PAIRS 0 \/ 8 \| MOVES 0 \| MISSES 0 \| TIME 0:0\d/.test(await hud(p)), await hud(p));
 // a pair by clicks
 let g = await H('return g'); let pr = pairOf(g.deck, g.deck[0]);
 await clickCard(p, pr[0]); r = await cardEl(p, pr[0]); ok('a click turns a card over and shows a drawn picture', r.o && /180/.test(r.tf) && r.front >= 1, r);
 await clickCard(p, pr[0]); r = await H('return g'); ok('clicking the same card again does nothing', r.open == 1 && r.moves == 0, r);
 await clickCard(p, pr[1]); await p.waitForTimeout(80); r = await H('return g');
 const live = q => q.evaluate(a => { const l = eval(a); return l.state.liveScore; }, app).catch(() => null);
 const pops = await p.evaluate(() => ({pop:[...document.querySelectorAll('[data-gp=mm-pop]')].map(x => x.textContent), sp:document.querySelectorAll('[data-gp=mm-spark]').length}));
 ok('a pair: found 1, 1 move, no miss, a PAIR pop and sparks', r.found == 1 && r.moves == 1 && r.misses == 0 && r.streak == 1 && pops.pop.includes('PAIR') && pops.sp == 16, {r, pops});
 const ls = await live(p); ok('the score rule is the old one (1000 - 25 per move - 5 per second)', ls == null || Math.abs(ls - (1000 - 25 - r.secs*5)) <= 5, {ls, secs:r.secs});
 await p.waitForTimeout(350); r = await cardEl(p, pr[1]); ok('found cards get a tick and stay open', r.o && r.tick == 'block', r);
 await p.waitForTimeout(700); ok('pops and sparks clean themselves up', await p.evaluate(() => document.querySelectorAll('[data-gp=mm-pop],[data-gp=mm-spark]').length) == 0);
 // a miss
 let fp = await freePairs(p); await clickCard(p, fp[0][0]); await clickCard(p, fp[1][0]); await p.waitForTimeout(60);
 r = await H('return g'); ok('two different cards: a miss, the table waits', r.lock && r.moves == 2 && r.misses == 1 && r.streak == 0, r);
 await clickCard(p, fp[2][0]); r = await H('return g'); ok('a third card cannot be turned while two are up', r.open == 0 && !(await cardEl(p, fp[2][0])).o, r);
 await p.waitForTimeout(800); r = await cardEl(p, fp[0][0]); const g2 = await H('return g'); ok('they turn back after the old 0.65 s', !r.o && !/180/.test(r.tf) && !g2.lock, {r, lock:g2.lock});
 // keys
 const c0 = (await H('return g')).cur, want1 = ((c0 % 4) + 1) % 4 + ((Math.floor(c0 / 4) + 1) % 4) * 4;
 await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); r = await H('return g'); ok('arrow keys move a gold frame', r.cur == want1 && r.kb && /0px 0px 0px 4px/.test((await cardEl(p, want1)).ring), {c0, cur:r.cur});
 await p.keyboard.press('A'); await p.keyboard.press('W'); r = await H('return g'); ok('capital A and W move it too (Caps Lock)', r.cur == c0, r.cur);
 for (let k = 0; k < c0 % 4; k++) await p.keyboard.press('a'); await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('the frame wraps round the edge', r.cur % 4 == 3 && Math.floor(r.cur / 4) == Math.floor(c0 / 4), r.cur);
 fp = await freePairs(p); const moveTo = async i => { const g = await H('return g'); const cx = g.cur % 4, cy = Math.floor(g.cur / 4), tx = i % 4, ty = Math.floor(i / 4); for (let k = 0; k < (tx - cx + 4) % 4; k++) await p.keyboard.press('d'); for (let k = 0; k < (ty - cy + 4) % 4; k++) await p.keyboard.press('s'); };
 await moveTo(fp[0][0]); await p.keyboard.down('Space'); await p.keyboard.down('Space'); await p.keyboard.down('Space'); await p.keyboard.up('Space'); r = await H('return g');
 ok('Space flips the framed card; a held Space is one flip', r.open == 1 && (await cardEl(p, fp[0][0])).o, r);
 await moveTo(fp[0][1]); await p.keyboard.press('Enter'); await p.waitForTimeout(60); r = await H('return g'); ok('Enter flips the second one: a pair by keys', r.found == 2 && r.streak == 1, r);
 await clickCard(p, fp[1][0]); await clickCard(p, fp[1][1]); await p.waitForTimeout(60);
 r = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-pop]')].map(x => x.textContent)); ok('two pairs in a row say so', r.includes('2 IN A ROW'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 // Animations off
 await p.waitForTimeout(900); await p.evaluate(() => { window.Arcade.lowFx = true; }); fp = await freePairs(p); await clickCard(p, fp[0][0]); await clickCard(p, fp[0][1]); await p.waitForTimeout(60);
 r = await p.evaluate(() => ({sp:document.querySelectorAll('[data-gp=mm-spark]').length, tr:document.querySelector('[data-gp=mm-card][data-o]').firstChild.style.transition, pop:document.querySelectorAll('[data-gp=mm-pop]').length}));
 ok('Animations off: no sparks, cards turn at once, the words still show', r.sp == 0 && r.pop == 1 && (await H('return g')).found == 4, r); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // the arcade's own Hint button still lights up a pair on the new cards
 const hinted = await p.evaluate(() => { const hb = [...document.querySelectorAll('button')].find(x => /^Hint/.test(x.textContent.trim())); if (!hb) return -1; hb.click(); return [...document.querySelectorAll('[data-gp=mm-card]')].filter(c => /solid/.test(c.style.outline)).length; });
 ok('the Hint button lights up one pair of face-down cards', hinted == 2, hinted);
 // save, close, reload
 const before = await H('return {g:g, snap:h.snap()}');
 ok('the snapshot keeps its old fields and gains st, bst', Object.keys(before.snap).sort().join() == 'NP,bst,deck,el,matched,moves,probs,st' && before.snap.matched.length == 8 && before.snap.moves == before.g.moves, before.snap);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 ok('closing the game removed its test hook and key handler', await p.evaluate(() => !window.Arcade._dbg.memory));
 const sn = await snapOf(p); console.log('   saved snapshot:', String(sn).slice(0, 110));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); B = await box(p);
 r = await H('return g'); let s = await scr(p); ok('after a reload: WELCOME BACK with the pairs and moves', r.st == 'saved' && /WELCOME BACK/.test(s) && /4 of 8 pairs found/.test(s) && new RegExp(before.g.moves + ' moves').test(s), {st:r.st, s});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await open(p, app); r = await H('return g'); s = await scr(p);
 ok('closing a loaded game without resuming keeps it saved', r.st == 'saved' && /4 of 8 pairs found/.test(s), {st:r.st, s});
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 const openN = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].filter(c => c.dataset.o && /180/.test(c.firstChild.style.transform) && c.firstChild.lastChild.lastChild.style.display == 'block').length);
 ok('Enter resumes it: same deck, 4 pairs open with ticks, moves and records kept', r.st == 'play' && r.deck.join() == before.g.deck.join() && r.found == 4 && r.moves == before.g.moves && openN == 8 && r.rec.pr == 4, {r, openN});
 // finish the table
 fp = await freePairs(p); for (let i = 0; i < fp.length - 1; i++) { await clickCard(p, fp[i][0]); await clickCard(p, fp[i][1]); }
 await H('h.set({g:2}); return 1'); const last = fp[fp.length - 1]; await clickCard(p, last[0]); await clickCard(p, last[1]); await p.waitForTimeout(100);
 r = await H('return g'); ok('the last pair ends the game at once (no more flips)', r.st == 'done' && r.found == 8, r);
 await p.waitForTimeout(550); s = await scr(p); r = await H('return g');
 ok('end screen: moves, score, misses, time, best, and the Fern card back earned at 3 tables', /PERFECT MEMORY|ALL MATCHED/.test(s) && /moves · score \d+/.test(s) && /miss(es)?, \d:\d\d on the clock/.test(s) && /Best score on this table: \d+/.test(s) && /New card back: Fern/.test(s) && r.rec.g == 3 && r.look == 'fern' && r.rec.bs['8'] > 0 && r.rec.bm['8'] == r.moves && r.rec.bt['8'] != null, {s, rec:r.rec});
 ok('a game with 6 misses or fewer says PERFECT MEMORY and counts it', (r.misses <= 6) == /PERFECT MEMORY/.test(s) && r.rec.pf == (r.misses <= 6 ? 1 : 0), {m:r.misses, pf:r.rec.pf});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Space'); await p.waitForTimeout(100); r = await H('return g'); ok('a key right after the last pair does not skip the end screen', r.st == 'done' && r.screen, r.st);
 ok('a finished game leaves no save behind', (await H('return h.snap()')) == null);
 await p.waitForTimeout(800); await p.keyboard.down('Space'); await p.keyboard.down('Space'); await p.keyboard.up('Space'); await p.waitForTimeout(300); r = await H('return g');
 ok('Space deals again; the new cards wear the Fern back', r.st == 'play' && r.moves == 0 && r.found == 0 && r.open == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // picking a look: finish quickly to get to a screen with the card
 fp = await freePairs(p); for (const q of fp) { await clickCard(p, q[0]); await clickCard(p, q[1]); } await p.waitForTimeout(1400);
 await p.click('[data-gp=help]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-sk=plain]').click()); r = await H('return g');
 const cardTxt = await p.evaluate(() => document.querySelector('[data-gp=card]').textContent);
 ok('an earned card back can be picked in the card; the records show there', r.look == 'plain' && JSON.parse(await lsRec(p)).sk == 'plain' && /tables cleared 4/.test(cardTxt) && /pairs found 16/.test(cardTxt), {look:r.look, cardTxt:cardTxt.slice(300, 520)});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Enter'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
 fp = await freePairs(p); for (const q of fp) { await clickCard(p, q[0]); await clickCard(p, q[1]); } await p.waitForTimeout(1400); s = await scr(p); r = await H('return g');
 ok('the fifth cleared table brings the Camp pictures', /New pictures: Camp/.test(s) && r.pics == 'camp' && r.rec.g == 5, {s, pics:r.pics});
 await p.keyboard.press('Enter'); await p.waitForTimeout(300); fp = await freePairs(p); for (const q of fp.slice(0, 7)) { await clickCard(p, q[0]); await clickCard(p, q[1]); } await p.waitForTimeout(500);
 r = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => c.firstChild.lastChild.title)); ok('the next deal shows camp pictures (Lantern, Canoe ...)', r.includes('Lantern') && r.includes('Mug') && !r.includes('Pine'), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 fp = await freePairs(p); for (const q of fp) { await clickCard(p, q[0]); await clickCard(p, q[1]); } await p.waitForTimeout(1400);
 await p.click('[data-gp=help]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-ps=forest]').click()); r = await H('return g');
 const fit2 = await p.evaluate(() => { const k = document.querySelector('[data-gp=card]').firstChild; return {sh:k.scrollHeight, ch:k.clientHeight, names:document.querySelector('[data-gp=mm-pics]').textContent}; });
 ok('the picture set can be switched back in the card, which still fits', r.pics == 'forest' && /PineAcorn/.test(fit2.names) && fit2.sh <= fit2.ch + 1, {r:r.pics, fit2});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // Learning on
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600); await open(p, app); await p.evaluate(() => { window.Arcade.edu.on = true; });
 await p.keyboard.press('Space'); await p.waitForTimeout(300); r = await H('return g'); const eduOn = await p.evaluate(() => window.Arcade.edu.on);
 if (eduOn) { const t = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].map(c => c.firstChild.lastChild.textContent)); pr = pairOf(r.deck, r.deck[0]); await clickCard(p, pr[0]); await clickCard(p, pr[1]); await p.waitForTimeout(60); const g3 = await H('return g');
  ok('Learning on: the cards show questions and answers, and a question pairs with its answer', t.every(x => x.length > 0) && t[pr[0]] != t[pr[1]] && g3.found == 1, {t, g3}); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); }
 else console.log('   (Learning could not be switched on from the test: not run)');
 await p.evaluate(() => { window.Arcade.edu.on = false; }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 // an unreadable record file is left alone
 await p.evaluate(() => localStorage.setItem('wl-memory-rec', '{bad')); await open(p, app); await p.keyboard.press('Space'); await p.waitForTimeout(300);
 g = await H('return g'); pr = pairOf(g.deck, g.deck[0]); await clickCard(p, pr[0]); await clickCard(p, pr[1]); await p.waitForTimeout(100);
 ok('an unreadable record file is never written over', (await lsRec(p)) == '{bad' && (await H('return g')).recBad && (await H('return g')).found == 1);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 // Hard (20 cards, 5 columns) with Sneak Peek
 await p.evaluate(() => localStorage.removeItem('wl-memory-rec')); await open(p, app); await p.evaluate(() => { window.Arcade.diff = 'hard'; window.Arcade.upg = {peek:2}; [...document.querySelectorAll('[data-gp=mm-screen] button')].find(x => /Deal cards|New deal/.test(x.textContent)).click(); });
 await p.waitForTimeout(300); r = await H('return g');
 const up = () => p.evaluate(() => [...document.querySelectorAll('[data-gp=mm-card]')].filter(c => /180/.test(c.firstChild.style.transform)).length);
 if (r.NP == 10) { const u1 = await up(); B = await box(p); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
  await clickCard(p, 0); const g5 = await H('return g'); await p.waitForTimeout(1300); const u2 = await up();
  ok('Hard deals 20 cards; Sneak Peek shows them all, locks the table, then turns them back', r.deck.length == 20 && u1 == 20 && g5.open == 0 && g5.lock && u2 == 0 && !(await H('return g')).lock, {u1, u2, g5});
  await p.keyboard.press('ArrowRight'); const k0 = (await H('return g')).cur; for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp'); const k1 = (await H('return g')).cur;
  ok('on 5 columns the frame goes round a row in 5 steps and up wraps to the last row', k1 % 5 == k0 % 5 && Math.floor(k1 / 5) == (Math.floor(k0 / 5) + 3) % 4, {k0, k1}); }
 else console.log('   (Hard could not be switched on from the test: not run)', r.NP);
 await p.evaluate(() => { window.Arcade.diff = 'normal'; }); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, with a snapshot from before this build
 const old = {NP:8, deck:[0,1,2,3,4,5,6,7,7,6,5,4,3,2,1,0], probs:null, matched:[0,15], moves:5, el:40};
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{memory:old}}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g'); s = await scr(q);
 ok('phone: a snapshot from before this build is offered (1 of 8 pairs, 5 moves)', r.st == 'saved' && /1 of 8 pairs found/.test(s) && /5 moves/.test(s), {st:r.st, s});
 ok('phone: the game fits the screen', B.x >= -1 && B.x + B.w <= B.iw + 1 && B.y + B.h <= B.ih + 1, B);
 await q.tap('text=Resume'); await q.waitForTimeout(400); r = await HM('return g');
 ok('phone: Resume loads it unchanged', r.st == 'play' && r.deck.join() == old.deck.join() && r.found == 1 && r.moves == 5 && r.secs >= 40 && r.secs < 50, r);
 const tapCard = async i => { const bb = await q.evaluate(i => { const c = document.querySelector('[data-gp=mm-card][data-i="'+i+'"]').getBoundingClientRect(); return [c.left + c.width/2, c.top + c.height/2]; }, i); await q.touchscreen.tap(bb[0], bb[1]); await q.waitForTimeout(80); };
 await tapCard(1); await tapCard(14); await q.waitForTimeout(100); r = await HM('return g'); ok('phone: two taps find a pair', r.found == 2 && r.moves == 6, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await tapCard(2); await tapCard(3); await q.waitForTimeout(900); r = await HM('return g'); ok('phone: a miss turns back', r.misses == 5 && !r.lock && r.open == 0, r);
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(600); await open(q, M.app); await q.tap('[data-gp=help]'); await q.waitForTimeout(250);
 r = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=gotit]').getBoundingClientRect(), rr = k.getBoundingClientRect(); return {txt:k.textContent.slice(0, 80), l:rr.left, r:rr.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight}; });
 ok('phone: the card says tap, fits the width, Got it can be reached', r && /Tap a card/.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1 && r.okVis, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.tap('[data-gp=gotit]'); await q.waitForTimeout(200); ok('phone: Got it closes the card', !(await HM('return g')).help);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
