// Games Polish, lap 4: Lumber Jump (45k). Medals for Golden Grove and Owl Hollow (bronze / silver / gold, read from the best points players already have, no new record field),
// the Crown lumberjack (a gold medal on either side tree), the rhythm count for quick chops (for show only), Tab stays inside the card, H closes it.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && typeof x == 'object' && x.txt) x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.lumber, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], Z = '[0,0,0,0,0,0,0,0,0]';
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('lumber')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=lj-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = R => [R.x + R.w/2, R.y + R.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=lj-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=lj-ok]').getBoundingClientRect(), ae = document.activeElement, lk = [...c.querySelectorAll('[data-sk]')], md = c.querySelector('[data-gp=lj-gmed],[data-gp=lj-hmed]'), st = c.querySelector('[data-gp=lj-gstart],[data-gp=lj-hstart]');
   return {isCard:k.tagName == 'DIV' && k.style.borderRadius == '16px', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     sks:lk.map(e => e.dataset.sk + e.dataset.open).join(), skTops:[...new Set(lk.map(e => Math.round(e.getBoundingClientRect().top)))].length, skFit:lk.every(e => e.scrollWidth <= e.clientWidth + 1 && e.lastChild.scrollWidth <= e.clientWidth + 1), skTxt:lk.map(e => e.lastChild.textContent).join('|'),
     foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || '?') : '', ring:ae ? getComputedStyle(ae).outlineStyle + ' ' + getComputedStyle(ae).outlineWidth : '',
     medal:md ? md.dataset.medal : null, tiers:md ? [...md.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join('') : null, medTxt:md ? md.textContent : '', medFit:md ? md.scrollWidth <= md.clientWidth + 1 && [...md.children].every(e => e.scrollWidth <= e.clientWidth + 1) : null, open:st ? st.dataset.open : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=lj-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-lumber-rec'));
 const src = fs.readFileSync('games-more.js', 'utf8'), a0 = src.indexOf("A.register('lumber'"), blk = src.slice(a0, src.indexOf('\n}});', a0));
 ok('no emoji or symbol characters in the Lumber Jump code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an OLD record file (from before the medals): silver in the grove already, nothing in the hollow
 const OLD = JSON.stringify({bs:45, lg:300, g:9, sv:2, sk:'green', gb:65, gg:4, gd:5, gs:6, hb:20, hg:2, hk:1, ho:1});
 await p.evaluate(s => localStorage.setItem('wl-lumber-rec', s), OLD); await p.reload(); await p.waitForTimeout(5500);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged: silver from the old grove best, no hollow medal, no Crown, the look kept', r.st == 'ready' && r.mode == 'c' && r.medG == 2 && r.medH == 0 && !r.crown && r.skin == 'green' && r.newMed == 0 && r.GMED.join() == '30,60,100' && r.HMED.join() == '25,50,90', r);
 ok('the record file was not rewritten by opening the game', (await raw(p)) === OLD);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const t0 = await tix();
 // the card: seven looks, Tab, H
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('H opens How to play: seven looks on one line that fit, the Rhythm line, the page fits', c && c.isCard && c.sks == 'plain1,green1,hat0,gold0,fall1,night0,crown0' && c.skTops == 1 && c.skFit && /Gold medal$/.test(c.skTxt) && /Rhythm\./.test(c.txt) && /just for show/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.bad && c.foc == 'lj-tab0', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 const seq = []; for (let i = 0; i < 9 /* 47g: a fourth tab, Medals */; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the open buttons only and comes back to the first', seq.join() == 'lj-tab1,lj-tab2,lj-tab3,plain,green,fall,lj-ok,lj-tab0,lj-tab1', seq);
 c = await card(p); ok('the focused button has a ring', /solid 3px/.test(c.ring), c.ring);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); c = await card(p); ok('Shift+Tab goes back round to Got it', c.foc == 'lj-ok', c.foc);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('Enter on a look reached with Tab picks it and keeps the focus', c && (await H('return g.skin')) == 'fall' && c.foc == 'fall', c);
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(60); await p.keyboard.press('h'); await p.waitForTimeout(100); ok('a second H in the first 0.35 s does not close it', await hasCard(p));
 await p.waitForTimeout(400); await p.keyboard.press('Shift+H'); await p.waitForTimeout(200); ok('capital H closes it too', !(await hasCard(p)));
 await H('h.helpK(1); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('Golden Grove page: the medal row shows bronze and silver, the gold place is empty, and the page fits', c && c.medal == '2' && c.tiers == '110' && /Bronze 30/.test(c.medTxt) && /Silver 60/.test(c.medTxt) && /Gold 100/.test(c.medTxt) && c.medFit && /The Crown for a gold medal/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); c = await card(p);
 ok('Owl Hollow page: three empty medal places, and the page fits', c && (await H('return g.helpPage')) == 2 && c.medal == '0' && c.tiers == '000' && /Bronze 25/.test(c.medTxt) && /Gold 90/.test(c.medTxt) && c.medFit && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, not the game', !(await hasCard(p)) && !!(await H('return g.st')));
 // Golden Grove: silver is held already, gold at 100
 ok('the grove opens', (await H('return h.grove()')) === true); await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:${Z}, exs:${Z}, gPts:58}); return 1`);
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(120); r = await H('return g');
 ok('a point below the old best moves no medal', r.gPts == 59 && r.newMed == 0 && r.medG == 2 && r.rec.gb == 65 && !/MEDAL/.test(r.ban + r.banQ.join()), r);
 await H(`h.set({logs:${Z}, exs:[1,0,0,0,0,0,0,0,0], gPts:98}); return 1`); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); r = await H('return g');
 ok('a golden log is still 3 points, and 100 points earn the gold medal and the Crown', r.gPts == 101 && r.rec.gb == 101 && r.medG == 3 && r.newMed == 3 && r.crown && r.skin == 'crown' && r.rec.sk == 'crown' && /GOLD MEDAL/.test(r.ban + r.banQ.join()) && /NEW LOOK: CROWN/.test(r.ban + r.banQ.join()) && /New medal: Gold\. The best there is\./.test(r.endMed), r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('the grove pays nothing, sends no score and saves no game', (await tix()) == t0 && (await live()) == 0 && (await saved()) == 'null');
 await H('h.set({logs:[0,1,0,0,0,0,0,0,0], exs:[0,0,0,0,0,0,0,0,0], hats:0, side:1}); return 1'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000); r = await H('return g');
 ok('the grove game ends with the medal line', r.st == 'over' && r.mode == 'g' && r.newMed == 3 && r.newSk == 'Crown' && r.rec.gg == 5, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.set({logs:[0,1,0,0,0,0,0,0,0], exs:${Z}, hats:0, side:1}); return 1`); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000); r = await H('return g');
 ok('a worse grove game lowers nothing', r.st == 'over' && r.gPts == 1 && r.rec.gb == 102 && r.medG == 3 && r.newMed == 0 && r.skin == 'crown' && r.endMed == 'Gold medal. The best there is.', r);
 let rk = Object.keys(JSON.parse(await raw(p))).sort().join(); ok('the record file gained no field', rk == Object.keys(JSON.parse(OLD)).sort().join(), rk);
 // Owl Hollow: bronze at 25
 ok('back, then the hollow opens', (await H('return h.back()')) === true && (await H('return h.hollow()')) === true); r = await H('return g'); ok('the hollow start screen names the first medal', r.endMed == 'Bronze medal at 25 points', r.endMed);
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:${Z}, exs:${Z}, gPts:24}); return 1`); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); r = await H('return g');
 ok('25 hollow points earn bronze, and no look', r.gPts == 25 && r.medH == 1 && r.newMed == 1 && r.rec.hb == 25 && r.rec.gb == 102 && /BRONZE MEDAL/.test(r.ban + r.banQ.join()) && r.newSk == '' && r.endMed == 'New medal: Bronze. Silver medal at 50 points', r);
 await H('h.set({logs:[0,1,0,0,0,0,0,0,0], exs:[0,0,0,0,0,0,0,0,0], hats:0, side:1}); return 1'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('back to Lumber Jump', (await H('return h.back()')) === true && (await H('return g.mode')) == 'c'); await p.waitForTimeout(100); r = await H('return g');
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // rhythm in Lumber Jump: for show only
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}); return 1`);
 for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('six quick chops: rhythm 6, six logs, six points', r.rhy == 6 && r.rhyNow == 6 && r.score == 6 && (await live()) == 6, r);
 await H('h.set({rhy:12}); return 1'); await p.waitForTimeout(60); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); await H('h.set({rhy:6}); return 1');
 await p.waitForTimeout(600); r = await H('return g'); ok('a pause in the chopping drops the rhythm from the screen', r.rhyNow == 0 && r.st == 'play', r);
 await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('the next chop starts at 1, the best is kept', r.rhy == 1 && r.rhyBest >= 6 && r.score == 7, r);
 for (let i = 0; i < 9; i++) await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('ten in a row: a RHYTHM 10 pop, the score is still one per log', r.rhy == 10 && r.rhyBest == 10 && r.score == 16 && r.pops.includes('RHYTHM 10') && (await live()) == 16, r);
 await H('h.set({logs:[0,0,1,0,-1,0,0,1,0]}); return 1');
 // pause: the waiting game, the shut start button is skipped by Tab
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); ok('Enter pauses and the rhythm is dropped', r.st == 'ready' && r.paused && r.rhy == 0, r);
 await H('h.helpK(1); return 1'); await p.waitForTimeout(450); const seq2 = []; for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); seq2.push((await card(p)).foc); } c = await card(p);
 ok('over a waiting game Tab skips the shut Play button', c.open == '0' && seq2.join() == 'lj-tab2,lj-tab3,lj-ok,lj-tab0', [c.open, seq2]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await saved(); ok('the snapshot has the same seven fields as before', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'hats,logs,score,side,sv,time,v'; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game waits, and the medals and the Crown are kept', r.st == 'ready' && r.resumed && r.score == 16 && r.logs.join() == '0,0,1,0,-1,0,0,1,0' && r.rec.gb == 102 && r.rec.hb == 26 && r.medG == 3 && r.medH == 1 && r.skin == 'crown', r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone: an unreadable record file is left alone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-lumber-rec', '{not json')); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: an unreadable record file gives no medal and is not written over', r.recBad && r.medG == 0 && r.medH == 0 && !r.crown && r.skin == 'plain' && (await raw(q)) === '{not json', r);
 await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(200); ok('phone: it still plays, and the file is untouched', (await HM('return g.st')) == 'play' && (await raw(q)) === '{not json');
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(600);
 // old records that already hold a hollow gold: the Crown is open but not put on
 const OLD2 = JSON.stringify({bs:45, lg:300, g:9, sv:2, sk:'green', gb:33, gg:4, gd:5, gs:6, hb:120, hg:3, hk:9, ho:9});
 await q.evaluate(s => { localStorage.setItem('wl-lumber-rec', s); }, OLD2); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: an old hollow best of 120 is a gold medal, the Crown is open, the picked look stays', r.medH == 3 && r.medG == 1 && r.crown && r.skin == 'green' && (await raw(q)) === OLD2, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await HM('h.help(0); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: How to play fits the screen with seven looks on one line, the Crown open', c && c.l >= -1 && c.r <= c.iw + 1 && c.sks == 'plain1,green1,hat0,gold0,fall0,night1,crown1' && c.skTops == 1 && c.skFit && /Crown$/.test(c.skTxt), c);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-sk=crown]'); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: a tap puts the Crown on', r.skin == 'crown' && r.rec.sk == 'crown' && r.rec.hb == 120 && r.rec.gb == 33, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.tap('[data-gp=lj-tab2]'); await q.waitForTimeout(500); c = await card(q); ok('phone: the Owl Hollow page shows all three medals and fits', c && c.medal == '3' && c.tiers == '111' && c.medFit && c.l >= -1 && c.r <= c.iw + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
