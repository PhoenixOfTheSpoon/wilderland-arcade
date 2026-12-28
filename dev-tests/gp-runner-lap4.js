// Games Polish, lap 4: Trail Runner (46f). Bronze, silver and gold medals in the three games, read from records that already exist (no medal is
// stored), the Medals page (a fourth tab), the Ember coat for 5 medal points, the medal and the next-medal line on the start and end screens,
// MEDAL SCORE said in a run, the pale runner of your fastest Creek Dash (new record field `ds`), and that the old rules and records are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && x.HUNT_T) x = {st:x.st, mode:x.mode, score:x.score, med:x.med, mpts:x.mpts, newMd:x.newMd, emberNew:x.emberNew, medSaid:x.medSaid, mline:x.mline, coat:x.coat, rec:x.rec, ban:x.ban, banQ:x.banQ, pops:x.pops, dT:x.dT, dCs:x.dCs, dNew:x.dNew, dGh:x.dGh, gh:x.gh, dist:x.dist, recBad:x.recBad}; if (x && typeof x.txt == 'string') x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.runner(), g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('runner')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=tr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=tr-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=tr-ok]').getBoundingClientRect(), a = document.activeElement, pt = c.querySelector('[data-gp=tr-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''), tabR:[...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top)).join(','), tabW:(hs => Math.max(...hs) - Math.min(...hs) <= 3)([...c.querySelectorAll('[data-tab]')].map(e => e.getBoundingClientRect().height)),
     md:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + e.dataset.v + ':' + [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(' '), mdIn:[...c.querySelectorAll('[data-md]')].every(e => { const R = e.getBoundingClientRect(); return [...e.querySelectorAll('[data-tier]')].every(t => t.getBoundingClientRect().right <= R.right + 1 && t.scrollWidth <= t.clientWidth + 1); }), pics:c.querySelectorAll('[data-md] canvas').length,
     pts:pt ? pt.dataset.pts : null, ptsTxt:pt ? pt.textContent : '', sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(','),
     foc:a && c.contains(a) ? (a.dataset.tab || a.dataset.sk || a.dataset.gp || a.textContent) : null}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=tr-card]'));
 const lsRec = q => q.evaluate(() => localStorage.getItem('wl-runner-rec'));
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, ${app}.P.earned])`);
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('runner'"), src.indexOf('\n}});\n', src.indexOf("A.register('runner'")));
 ok('no emoji or symbol characters in the Trail Runner code', !/[^\x00-\x7F]/.test(blk));
 const OLD = {g:7, bs:5200, bd:400, ba:9, ac:30, td:6000, sk:'moss', hb:90, hg:3, ha:120, db:4600, dg:1, df:3};
 await p.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 ok('a record file from before this build loads unchanged and is not rewritten', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await lsRec(p)) == JSON.stringify(OLD) && r.coat == 'moss', r.rec);
 ok('old bests count: silver in Trail Runner, bronze in the hunt and the dash, 4 medal points, no Ember coat yet', r.med.join() == '2,1,1' && r.mpts == 4 && r.EMBER_NEED == 5 && !r.newMd, r);
 ok('the start screen names the next medal', r.mline == 'Next: the gold medal, 12,000 points.', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the Medals page ----
 await p.mouse.click(...at(B, ...mid(r.HB))); await W(500); c = await card(p);
 ok('the card has four tabs on one line and How to play still fits with its six coats', c && c.tabs == '10000' && Math.max(...c.tabR.split(',')) - Math.min(...c.tabR.split(',')) <= 3 && c.tabW && c.sks == 'rust1,moss1,dusk0,gold0,frost0,river0' && c.sh <= c.ch + 1, c);
 await p.click('[data-tab=med]'); await W(300); c = await card(p);
 ok('the Medals tab: three rows with the record and the medals held', c && c.tabs == '00010' && c.md == 'r2:5200:110 h1:90:100 d1:4600:100' && c.pics == 9, c);
 ok('it names every limit, the points and the Ember coat', c && /Bronze: 1,500 points/.test(c.txt) && /Gold: 12,000 points/.test(c.txt) && /Silver: 140 acorns/.test(c.txt) && /Bronze: 52\.00 s or less/.test(c.txt) && /Gold: 38\.00 s or less/.test(c.txt) && /Best: 46\.00 s\. You hold bronze\./.test(c.txt) && /Best: 5,200 points\. You hold silver\./.test(c.txt) && c.pts == '4' && /Medal points: 4 of 9/.test(c.ptsTxt) && /5 points earn the Ember coat/.test(c.ptsTxt) && /pay no points or tickets/.test(c.txt) && c.sks == 'ember0', c);
 ok('the Medals page fits without scrolling, nothing spills, no symbol characters', c && c.sh <= c.ch + 1 && c.okVis && c.mdIn && !c.bad, c && {sh:c.sh, ch:c.ch, in:c.mdIn});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=ember]', {force:true}); await W(150); ok('the shut Ember coat cannot be picked', (await H('return g.coat')) == 'moss' && (await lsRec(p)) == JSON.stringify(OLD));
 { const seen = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seen.push((await card(p)).foc); } ok('Tab walks the four tabs and Got it and skips the shut coat', seen.join(',') == 'help,hunt,dash,med,day,tr-ok,help', seen); }
 await p.keyboard.press('Escape'); await W(200); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // ---- Trail Runner: the medal score is said once, the medal comes with the record ----
 await p.keyboard.press(' '); await W(300); await H('h.set({clear:1}); return 1'); r = await H('return g');
 ok('Space starts a run of Trail Runner as before', r.st == 'play' && r.mode == 'run' && r.speed > 200 && r.speed < 330 && r.lives >= 1 && r.medSaid == 2, r);
 await H('h.set({clear:1, dist:59000}); return 1'); await W(500); r = await H('return g');
 ok('a score past a medal you already hold says nothing', r.score >= 5900 && r.score < 6200 && r.medSaid == 2 && !/MEDAL/.test(r.ban + r.banQ.join()), r);
 await H('h.set({clear:1, dist:119940}); return 1'); await W(900); r = await H('return g');
 ok('passing 12,000 says GOLD MEDAL SCORE once, the score is still 1 a metre', r.score >= 12000 && r.score == Math.floor(r.dist/10) + r.acorns*20 && r.medSaid == 3 && /GOLD MEDAL SCORE/.test(r.ban + r.banQ.join()) && r.med[0] == 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.set({clear:1, lives:1, inv:0, ob:{x:112}}); return 1'); await W(400); r = await H('return g'); if (r.st != 'over') { await W(900); r = await H('return g'); }
 ok('the run ends: the record moves, GOLD is held, the fifth point puts the Ember coat on', r.st == 'over' && r.rec.bs == r.score && r.rec.g == 8 && r.med.join() == '3,1,1' && r.newMd == 3 && r.mpts == 5 && r.emberNew && r.coat == 'ember' && r.rec.sk == 'ember' && r.newBest, r);
 ok('the record file gained no field', Object.keys(JSON.parse(await lsRec(p))).sort().join() == Object.keys(OLD).sort().join(), await lsRec(p));
 await W(900); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.HB))); await W(500); await p.click('[data-tab=med]'); await W(300); c = await card(p);
 ok('the Medals page after it: gold, 5 points, the Ember coat open and on', c && /^r3:\d+:111 /.test(c.md) && c.pts == '5' && c.sks == 'ember1' && /You have the Ember coat on\./.test(c.ptsTxt) && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await W(300); await p.click('[data-tab=help]'); await W(450); await p.click('[data-sk=moss]'); await W(450); ok('an old coat can still be picked', (await H('return g.coat')) == 'moss');
 await p.click('[data-tab=med]'); await W(450); c = await card(p); ok('then the page says to press it', /press it to put it on/.test(c.ptsTxt), c.ptsTxt); await p.click('[data-sk=ember]'); await W(300);
 c = await card(p); ok('and the Ember coat is picked on the Medals page, the card stays there', (await H('return g.coat')) == 'ember' && c && c.tabs == '00010' && JSON.parse(await lsRec(p)).sk == 'ember', c);
 await p.keyboard.press('Escape'); await W(300);
 // ---- Acorn Hunt ----
 const m0 = await money();
 await p.keyboard.press('h'); await W(300); r = await H('return g'); ok('H starts an Acorn Hunt, the news of the last run is gone', r.st == 'play' && r.mode == 'hunt' && r.speed == 330 && !r.newMd && !r.emberNew, r);
 await H('h.set({clear:1, acorns:145, hT:.05}); return 1'); await W(1000); r = await H('return g');
 ok('145 acorns: silver in the hunt, the old records move as before', r.st == 'over' && r.rec.hb == 145 && r.rec.hg == 4 && r.rec.ha == 265 && r.med.join() == '3,2,1' && r.newMd == 2 && r.mpts == 6 && !r.emberNew && r.mline == 'Next: the gold medal, 200 acorns.', r);
 await W(800); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await W(300); await H('h.set({clear:1, acorns:60, hT:.05}); return 1'); await W(1000); r = await H('return g');
 ok('a weaker hunt takes no medal away and gives none', r.st == 'over' && r.rec.hb == 145 && r.med[1] == 2 && !r.newMd, r);
 // ---- Creek Dash: the medal and the pale runner ----
 await W(800); r = await H('return g'); await p.mouse.click(...at(B, ...mid(r.HD))); await W(200); r = await H('return g');
 ok('a first dash has no pale runner yet (the old file has no times)', r.st == 'play' && r.mode == 'dash' && r.dGh == null && r.dSpl.length == 0, r);
 await W(900); await H('h.set({clear:1, dT:43, dDist:14990}); return 1'); await W(900); r = await H('return g');
 ok('43 s: silver in the dash, the best time moves down, its times are kept in ds', r.st == 'over' && r.rec.db == r.dCs && r.dCs >= 4300 && r.dCs < 4400 && r.dNew && r.med.join() == '3,2,2' && r.newMd == 2 && Array.isArray(r.rec.ds) && r.rec.ds.length == 15 && r.rec.ds[14] <= r.dCs + 1 && r.rec.dg == 2, r);
 ok('ds is the only new field of the record file', Object.keys(JSON.parse(await lsRec(p))).sort().join() == Object.keys(OLD).concat('ds').sort().join(), await lsRec(p));
 const DS = Array.from({length:15}, (_, i) => (i + 1)*260); await H('h.set({rec:{ds:' + JSON.stringify(DS) + ', db:3900}}); return 1');
 await W(800); await p.keyboard.press(' '); await W(1400); r = await H('return g');
 ok('the next dash has the pale runner: it waits through READY, then runs at the kept pace', r.st == 'play' && r.mode == 'dash' && r.dGh && r.dGh.length == 15 && r.dT > .2 && Math.abs(r.gh - r.dT*100/260*1000) < 2, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.pause(); return 1'); await W(500); const g1 = await H('return [g.gh, g.dT]'); await W(500); const g2 = await H('return [g.gh, g.dT]'); ok('it stands still in a pause', g1[0] == g2[0] && g1[1] == g2[1], [g1, g2]);
 await p.keyboard.press(' '); await W(900);
 await H('h.set({clear:1, dT:11, dDist:4995}); return 1'); await W(300); r = await H('return g');
 ok('at 500 m the time is set against the pale runner (ahead here)', r.pops.some(s => /^-\d+\.\d\d s$/.test(s)) && r.dSpl.length == 5, r);
 await H('h.set({clear:1, dT:50, dDist:14990}); return 1'); await W(900); r = await H('return g');
 ok('a slower dash keeps the best time, its times and the medal', r.st == 'over' && r.rec.db == 3900 && JSON.stringify(r.rec.ds) == JSON.stringify(DS) && !r.dNew && !r.newMd && r.med[2] == 2 && r.rec.dg == 3, r);
 await W(800); await p.keyboard.press(' '); await W(1200); await H('h.set({clear:1, dT:36, dDist:14990}); return 1'); await W(900); r = await H('return g');
 ok('36 s: GOLD in the dash, the new times take the place of the old ones', r.st == 'over' && r.rec.db == r.dCs && r.dCs < 3700 && r.dNew && r.newMd == 3 && r.med.join() == '3,2,3' && r.mpts == 8 && r.rec.ds[14] <= r.dCs + 1 && r.rec.ds[14] < 3900 && r.mline == 'You hold the gold medal in Creek Dash.', r);
 await W(800); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('the hunts and the dashes paid no tickets', (await money()) == m0, [m0, await money()]);
 // ---- a reload ----
 const before = await lsRec(p); await p.reload(); await W(5000); await quiet(p); await open(p, app); await resume(p); await W(500); await quiet(p); B = await box(p); r = await H('return g');
 ok('after a reload the records, the medals and the coat are as they were (the River coat came with the third dash, as before)', (await lsRec(p)) == before && r.med.join() == '3,2,3' && r.mpts == 8 && r.coat == 'river' && r.st == 'ready' && r.mode == 'run' && r.mline == 'You hold the gold medal in Trail Runner.', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press(' '); await W(600); r = await H('return g'); ok('Trail Runner runs as before', r.st == 'play' && r.mode == 'run' && r.speed > 200 && r.speed < 330 && r.coat == 'river', r);
 await W(500); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await p.evaluate(`JSON.stringify((${app}.P.saves||{})['runner'] || null)`)); ok('a run of Trail Runner is still saved with the old fields only', sv && Object.keys(sv).sort().join() == 'acorns,dist,items,lives,nextAt,obs,p,score,speed,v', sv && Object.keys(sv));
 // ---- a record file that cannot be read is left alone ----
 await p.evaluate(() => localStorage.setItem('wl-runner-rec', '{not json'));
 await open(p, app); await resume(p); await W(500); await quiet(p); r = await H('return g');
 ok('an unreadable record file: no medals, no line, the plain coat', r.recBad && r.med.join() == '0,0,0' && r.mline == '' && r.coat == 'rust', r);
 await p.evaluate(app+'.closeAll()'); await W(600); ok('and the file is still there untouched', (await lsRec(p)) == '{not json');
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(o => localStorage.setItem('wl-runner-rec', JSON.stringify(o)), OLD);
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: the start screen with the old record', r.st == 'ready' && r.med.join() == '2,1,1' && B.x >= -1 && B.x + B.w <= B.iw + 1, {B});
 if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
 await q.touchscreen.tap(...at(B, ...mid(r.HB))); await q.waitForTimeout(500); await q.tap('[data-tab=med]'); await q.waitForTimeout(300); c = await card(q);
 ok('phone: the Medals page sits inside the screen, four tabs on one line, nothing spills', c && c.l >= -1 && c.r <= c.iw + 1 && c.okVis && c.tabs == '00010' && new Set(c.tabR.split(',')).size == 1 && c.mdIn && c.md == 'r2:5200:110 h1:90:100 d1:4600:100', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-16.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
