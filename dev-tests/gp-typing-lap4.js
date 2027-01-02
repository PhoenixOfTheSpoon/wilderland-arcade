// Games Polish, lap 4: Typing Race (46g). Bronze, silver and gold medals for the race, the Sprint and the Key Lessons, read from records that already
// exist (no medal is stored), the Medals page (a fourth tab), the Night Loon canoe for 5 medal points, the medal and the next-medal line on the screens,
// MEDAL REACHED said once in a race, the Pause button, no banner left behind the end screen, and that the old rules, records and saves are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.typing, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const noWN = q => q.evaluate(() => { const o = document.querySelector('.wlq-ov'); if (o) o.remove(); });
 const open = async (q, a) => { await noWN(q); await q.evaluate(a+`.open('typing')`); await q.waitForTimeout(1500); await noWN(q); };
 const pic = async (q, n) => { if (!shot) return; const B = await q.evaluate(() => { const r = document.querySelector('[data-gp=ty-wrap]').getBoundingClientRect(); return {x:r.x, y:r.y, width:r.width, height:r.height}; }); await q.screenshot({path:shot.replace('.png','-'+n+'.png'), clip:B}); };
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=ty-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=ty-ok]').getBoundingClientRect(), w = document.querySelector('[data-gp=ty-wrap]').getBoundingClientRect(), r = k.getBoundingClientRect(), pt = c.querySelector('[data-gp=ty-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, in:r.top >= w.top - .5 && r.bottom <= w.bottom + .5 && o.bottom <= r.bottom, tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), tabsY:(ys => Math.max(...ys) - Math.min(...ys) <= 2 ? 1 : 2)([...c.querySelectorAll('[data-tab]')].map(e => e.getBoundingClientRect().top)),
     md:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(' '), mdIn:[...c.querySelectorAll('[data-md]')].every(e => { const R = e.getBoundingClientRect(); return [...e.querySelectorAll('[data-tier]')].every(t => t.getBoundingClientRect().right <= R.right + 1 && t.scrollWidth <= t.clientWidth + 1); }), pics:c.querySelectorAll('[data-md] canvas').length,
     pts:pt ? pt.dataset.pts : null, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), skY:new Set([...c.querySelectorAll('[data-sk]')].map(e => Math.round(e.getBoundingClientRect().top))).size, bad:/[^\x00-\x7F]/.test(k.textContent)}; });
 const scrTxt = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ty-screen]'); return s ? [...s.children].map(e => e.textContent).join(' | ') : ''; });
 const scrMed = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ty-screen]'), w = document.querySelector('[data-gp=ty-wrap]').getBoundingClientRect(), c = s && s.querySelector('[data-gp=ty-endmed]'); if (!c) return null; const r = c.getBoundingClientRect(), f = s.firstElementChild.getBoundingClientRect(), l = s.lastElementChild.getBoundingClientRect(); return {m:c.dataset.m, md:c.dataset.md, in:r.top >= w.top + 4 && f.top >= w.top + 4 && l.bottom <= w.bottom - 4}; });
 const btns = q => q.evaluate(() => { const s = document.querySelector('[data-gp=ty-screen]'), w = document.querySelector('[data-gp=ty-wrap]').getBoundingClientRect(); return s ? [...s.querySelectorAll('button:not([data-gp=ty-mline])')].map(e => { const r = e.getBoundingClientRect(); return {k:e.dataset.gp, in:r.left >= w.left && r.right <= w.right && r.bottom <= w.bottom, y:Math.round(r.top)}; }) : []; });
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['typing'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned])`);
 const live = (q, a) => q.evaluate(a+'.state.liveScore');
 const word = () => H('return g.word'), W = ms => p.waitForTimeout(ms);
 const typeN = async n => { for (let i = 0; i < n; i++) { const w = await word(); await p.keyboard.type(w + ' '); } };
 const src = fs.readFileSync('games-skill.js', 'utf8'), blk = src.slice(src.indexOf("A.register('typing'"), src.indexOf('const SS = n =>'));
 ok('no emoji or symbol characters in the Typing Race code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk));
 const OLD = {bw_n:27, bs:200, w:90, g:7, ms:9, pk:'birch', sg:2, sp_n:880, l0:3, l1:1};
 await p.evaluate(o => localStorage.setItem('wl-typing-rec', JSON.stringify(o)), OLD);
 await open(p, app);
 let r = await H('return g'), s = await scrTxt(p), bb = await btns(p), m = await scrMed(p), c;
 ok('an old record file loads unchanged and is not rewritten', r.rec.bw_n == 27 && r.rec.sp_n == 880 && (await p.evaluate(() => localStorage.getItem('wl-typing-rec'))) == JSON.stringify(OLD), r.rec);
 ok('old records are medals already: silver race, bronze sprint, bronze lessons, 4 points', r.med == '211' && r.mpts == 4 && r.skin == 'birch', {med:r.med, pts:r.mpts});
 ok('the limits', JSON.stringify(r.MED.map(e => e.lim)) == '[[15,25,40],[900,600,400],[4,8,12]]' && r.MED[1].lo == 1 && r.LOON_NEED == 5, r.MED);
 ok('the start screen shows the race medal and names the next one, everything inside the board', m && m.m == '2' && m.md == 'r' && m.in && /Next medal: gold at 40 WPM in a race\./.test(s) && bb.every(x => x.in && x.y == bb[0].y) && bb.length == 4 && !/[^\x00-\x7F]/.test(s), {m, s, bb});
 await pic(p, 1);
 await p.keyboard.press('h'); await W(250); c = await card(p);
 ok('H opens How to play: four tabs on one line, the six old canoes, it fits', c && c.tabs == '1000' && c.tabsY == 1 && c.sks == 'birch1,red0,lake0,gold0,cedar0,maple0' && c.skY == 1 && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.in && !c.bad, c && Object.assign({}, c, {txt:0}));
 await p.click('[data-tab="3"]'); await W(250); c = await card(p);
 ok('the Medals page: three rows with the record and the medals held, 4 points, the Night Loon shut, it fits', c && c.tabs == '0001' && c.tabsY == 1 && c.md == 'r2:27:110 s1:880:100 l1:4:100' && c.mdIn && c.pics == 12 && c.pts == '4' && c.sks == 'loon0,heron0' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.in && !c.bad && /pay no points and no tickets/.test(c.txt) && /Best: 27 WPM/.test(c.txt) && /Best: 88\.0 s/.test(c.txt) && /4 of 12 stars/.test(c.txt) && /90\.0 s or less/.test(c.txt), c);
 await pic(p, 2);
 await p.click('[data-sk="loon"]'); await W(150); r = await H('return g'); ok('the shut Night Loon does nothing when clicked', r.skin == 'birch' && r.helpOpen && r.rec.pk == 'birch', r.skin);
 for (let i = 0; i < 5; i++) await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab walks the four tabs, skips the shut canoe and lands on Got it', r.foc == 'ty-ok', r.foc);
 await p.keyboard.press('Shift+Tab'); r = await H('return g'); ok('Shift+Tab goes back to the Medals tab', r.foc == 'tab-3', r.foc);
 await p.keyboard.press('Escape'); await W(200); r = await H('return g'); ok('Escape leaves the card, not the game', !r.helpOpen && r.st == 'idle', r.st);
 // a race: the Pause button, MEDAL REACHED once, gold and the Night Loon at the end
 const m0 = await money(p, app);
 await p.keyboard.press('Enter'); await W(300); r = await H('return g');
 const pb = await p.evaluate(() => { const e = document.querySelector('[data-gp=ty-pause]'), r = e.getBoundingClientRect(), w = document.querySelector('[data-gp=ty-wrap]').getBoundingClientRect(); const k = w.width / 480; return {vis:getComputedStyle(e).display != 'none', x:Math.round((r.left - w.left) / k), y:Math.round((r.top - w.top) / k), w:Math.round(r.width / k), txt:e.textContent, ti:e.tabIndex}; });
 ok('a race shows the Pause button between the pills', r.st == 'play' && r.pauseBtn && pb.vis && pb.x >= 198 && pb.x + pb.w <= 268 && pb.txt == 'PAUSE' && pb.ti == -1 && r.medSaid == 2, {pb, ms:r.medSaid});
 await typeN(2); await pic(p, 3); const left0 = (await H('return g')).left;
 await p.click('[data-gp=ty-pause]'); await W(200); r = await H('return g'); s = await scrTxt(p);
 ok('the Pause button pauses: the words are hidden, the button is gone, the clock waits', r.paused && r.st == 'play' && !r.pauseBtn && /PAUSED/.test(s) && (await p.evaluate(() => document.querySelector('[data-gp=ty-words]').style.visibility)) == 'hidden', {s, p:r.paused});
 await W(1500); r = await H('return g'); ok('...and no second is lost in the pause', r.left == left0 || r.left == left0 - 1, {a:left0, b:r.left}); const leftP = r.left;
 await p.keyboard.press('Enter'); await W(200); r = await H('return g'); ok('Enter goes on: the box has the keys again and the button is back', !r.paused && r.focus && r.pauseBtn && r.left <= leftP, r);
 await typeN(17); r = await H('return g');
 ok('19 right words: silver is held already, so nothing is said', r.typed == 19 && r.medSaid == 2 && !/MEDAL/.test(r.ban + r.banQ.join()), {t:r.typed, ban:r.ban, q:r.banQ});
 await typeN(1); r = await H('return g');
 ok('the 20th right word is 40 WPM: GOLD MEDAL REACHED, once', r.typed == 20 && r.medSaid == 3 && /GOLD MEDAL REACHED/.test(r.ban + r.banQ.join()), {t:r.typed, ban:r.ban, q:r.banQ});
 await typeN(1); r = await H('return g'); ok('...not again at the next word, and the score is still 10 a word', r.banQ.concat([r.ban]).filter(x => /MEDAL/.test(x)).length <= 1 && (await live(p, app)) == 210, r.banQ);
 await H('h.tick(40); return 1'); await W(300); r = await H('return g'); s = await scrTxt(p); m = await scrMed(p); bb = await btns(p);
 const KEYS = ['bw_n','bs','w','g','ms','pk','sg','sp_n','l0','l1','cl','l2','lg','sc'];
 ok('the race ends as before (42 WPM, score 210) with the gold medal and the Night Loon at 5 points', r.st == 'done' && r.end.wpm == 42 && r.end.sc == 210 && r.end.newMd == 'Gold medal: Race' && r.end.loon && r.med == '311' && r.mpts == 5 && r.skin == 'loon' && r.rec.pk == 'loon' && r.rec.bw_n == 42 && r.rec.g == 8 && r.rec.w == 111, {e:r.end, med:r.med, rec:r.rec});
 ok('the end screen says so, shows the gold medal, no banner is left behind it, everything inside the board', /New: the Gold Race medal!/.test(s) && /New canoe: Night Loon!/.test(s) && /42 WPM/.test(s) && m && m.m == '3' && m.in && r.ban == '' && !r.banQ.length && bb.every(x => x.in) && !/[^\x00-\x7F]/.test(s), {s, m, ban:r.ban, bb});
 ok('no new record field (only the fields older builds wrote)', Object.keys(r.rec).every(k => KEYS.includes(k)) && Object.keys(JSON.parse(await p.evaluate(() => localStorage.getItem('wl-typing-rec')))).every(k => KEYS.includes(k)), Object.keys(r.rec));
 await W(400); await pic(p, 4);
 await H('h.set({overT2:0}); h.help(3); return 1'); await W(250); c = await card(p);
 ok('the Medals page now: gold race, 5 points, the Night Loon open and on', c && c.md == 'r3:42:111 s1:880:100 l1:4:100' && c.pts == '5' && c.sks == 'loon1,heron0' && /Night Loon canoe is yours/.test(c.txt) && c.sh <= c.ch + 1 && c.in, c);
 await pic(p, 5);
 await p.click('[data-tab="0"]'); await W(200); await p.click('[data-sk="red"]'); await W(200); r = await H('return g'); ok('another canoe can be picked', r.skin == 'red', r.skin);
 await p.click('[data-tab="3"]'); await W(200); await p.click('[data-sk="loon"]'); await W(200); r = await H('return g'); c = await card(p); ok('...and the Night Loon picked again on the Medals page (the card stays there)', r.skin == 'loon' && c && c.tabs == '0001', r.skin);
 await p.keyboard.press('Escape'); await W(200);
 // the Sprint
 const m1 = await money(p, app);
 await p.click('[data-gp=ty-sprint]'); await W(300); await typeN(24); await H('h.set({sT:55}); return 1'); await typeN(1); await W(300); r = await H('return g'); s = await scrTxt(p); m = await scrMed(p);
 ok('a sprint in 55 s: the silver Sprint medal', r.st == 'done' && r.end.s == 1 && r.end.newMd == 'Silver medal: Sprint' && !r.end.loon && r.med == '321' && r.rec.sp_n >= 550 && r.rec.sp_n <= 560 && /New: the Silver Sprint medal!/.test(s) && m && m.m == '2' && m.md == 's' && m.in && r.ban == '', {e:r.end, s, m});
 await H('h.set({overT2:0}); return 1'); await p.click('[data-gp=ty-sagain]'); await W(300); await typeN(24); await H('h.set({sT:70}); return 1'); await typeN(1); await W(300); r = await H('return g'); s = await scrTxt(p);
 ok('a slower sprint keeps the record and the medal and names the next one', r.end.newMd == '' && r.med == '321' && r.rec.sp_n <= 560 && /Next medal: gold at 40\.0 s or less in a sprint\./.test(s), {e:r.end, s});
 // the lessons
 await H('h.set({overT2:0}); h.startL(1); return 1'); await W(300); await typeN(12); await W(300); r = await H('return g'); s = await scrTxt(p); m = await scrMed(p); bb = await btns(p);
 ok('lesson 2 with no slip: 6 stars, still bronze, the next medal is named, the screen fits', r.st == 'done' && r.end.stars == 3 && r.rec.l1 == 3 && r.end.newMd == '' && r.med == '321' && /Next medal: silver at 8 stars in the four lessons\./.test(s) && m && m.m == '1' && m.md == 'l' && m.in && bb.every(x => x.in), {e:r.end, s, m, bb});
 await H('h.set({overT2:0}); h.startL(2); return 1'); await W(300); await typeN(12); await W(300); r = await H('return g'); s = await scrTxt(p);
 ok('lesson 3: 9 stars, the silver Key Lessons medal', r.end.newMd == 'Silver medal: Key Lessons' && r.med == '322' && r.mpts == 7 && /New: the Silver Key Lessons medal!/.test(s), {e:r.end, s});
 await pic(p, 6);
 ok('sprints, lessons and medals paid no tickets', (await money(p, app)) == m1, {m0, m1});
 ok('still no new record field', Object.keys(r.rec).every(k => KEYS.includes(k)), Object.keys(r.rec));
 // a race closed half way, then a reload
 await H('h.set({overT2:0}); return 1'); await p.click('[data-gp=ty-race]'); await W(250); await typeN(1); await H('h.tick(3); return 1');
 const sn = await H('return h.snapNow()'); ok('the saved race has the old eight fields', sn && Object.keys(sn).sort().join() == 'T,errs,left,line,mx,sk,typed,wi', sn && Object.keys(sn));
 await p.evaluate(app+'.closeAll()'); await W(800); const snap2 = await saved(p, app);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500);
 await p.reload(); await W(5500); await open(p, app); r = await H('return g');
 ok('after a reload: the saved race waits, the medals and the Night Loon are there', r.st == 'saved' && snap2 != 'null' && (await saved(p, app)) == snap2 && r.med == '322' && r.mpts == 7 && r.skin == 'loon' && r.rec.bw_n == 42, {st:r.st, med:r.med, skin:r.skin});
 await p.keyboard.press('Enter'); await W(300); await typeN(1); r = await H('return g'); ok('the saved race goes on (gold is held: nothing is said)', r.st == 'play' && r.typed == 2 && r.medSaid == 3 && !/MEDAL/.test(r.ban + r.banQ.join()), {st:r.st, t:r.typed});
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a record file that cannot be read is left alone
 { const X = await L.start({ctx:{viewport:{width:1366,height:800}}}); const q = X.p, HX = mk(q);
   await q.evaluate(() => localStorage.setItem('wl-typing-rec', '[1,2]')); await open(q, X.app); r = await HX('return g'); s = await scrTxt(q); m = await scrMed(q);
   ok('an unreadable record file: no medals, no medal line, the plain canoe', r.recBad && r.med == '000' && r.mpts == 0 && !m && !/medal/i.test(s) && r.skin == 'birch', {med:r.med, s});
   await q.keyboard.press('Enter'); await q.waitForTimeout(300); for (let i = 0; i < 21; i++) { const ww = await HX('return g.word'); await q.keyboard.type(ww + ' '); } r = await HX('return g'); await HX('h.tick(40); return 1'); await q.waitForTimeout(300); const r2 = await HX('return g');
   ok('...a race still plays, nothing is said or handed out, the file is untouched', r.typed == 21 && r.medSaid == 0 && r2.st == 'done' && r2.end.newMd == '' && (await q.evaluate(() => localStorage.getItem('wl-typing-rec'))) == '[1,2]', {ms:r.medSaid, e:r2.end});
   await HX('h.set({overT2:0}); h.help(3); return 1'); await q.waitForTimeout(250); c = await card(q); ok('...and the Medals page says why', c && /cannot be read/.test(c.txt) && c.md == 'r0:0:000 s0:0:000 l0:0:000' && c.sh <= c.ch + 1 && c.in, c);
   ok('no page errors there', !X.errs.filter(e => !/Failed to load resource/.test(e)).length, X.errs.slice(0, 4)); await X.b.close(); }
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-typing-rec', JSON.stringify({bw_e:41, sp_h:390, l0:3, l1:3, l2:3, l3:3, g:5, sg:5, w:500, pk:'loon'})));
 await open(q, M.app); r = await HM('return g'); s = await scrTxt(q); bb = await btns(q); m = await scrMed(q);
 ok('phone: three golds from old records, the Night Loon on, the start screen inside the board', r.touch && r.med == '333' && r.mpts == 9 && r.skin == 'loon' && m && m.m == '3' && m.in && bb.every(x => x.in) && /You hold the gold Race medal\./.test(s), {med:r.med, m, bb, s});
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await q.tap('[data-gp=ty-help]'); await q.waitForTimeout(400); await q.tap('[data-tab="3"]'); await q.waitForTimeout(400); c = await card(q);
 ok('phone: the Medals page fits, four tabs on one line', c && c.tabs == '0001' && c.tabsY == 1 && c.md == 'r3:41:111 s3:390:111 l3:12:111' && c.mdIn && c.pts == '9' && c.sks == 'loon1,heron0' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.in, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await q.tap('[data-gp=ty-ok]'); await q.waitForTimeout(300); await q.tap('[data-gp=ty-start]'); await q.waitForTimeout(400); r = await HM('return g');
 ok('phone: a race starts and the Pause button can be tapped', r.st == 'play' && r.pauseBtn, r.st);
 await q.tap('[data-gp=ty-pause]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: paused', r.paused, r.paused);
 await q.waitForTimeout(300); await q.tap('[data-gp=ty-goon]'); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: Go on goes on', !r.paused && r.st == 'play', r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
