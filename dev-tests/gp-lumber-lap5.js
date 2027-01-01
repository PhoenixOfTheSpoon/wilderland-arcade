// Games Polish, lap 5: Lumber Jump (47g). Six medals read from the records players already have, the Medals page (the card's fourth tab),
// the Woodpile for 6 medal points (a switch, REC.wp), Give up on the pause screen of Golden Grove and Owl Hollow (G or the pill), five banners can wait.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { if (x && typeof x == 'object' && x.txt) x = Object.assign({}, x, {txt:x.txt.length}); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.lumber, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], Z = '[0,0,0,0,0,0,0,0,0]';
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('lumber')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=lj-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=lj-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=lj-ok]').getBoundingClientRect(), ae = document.activeElement, m = c.querySelector('[data-gp=lj-mds]'), pb = c.querySelector('[data-gp=lj-pile]'), tb = [...c.querySelectorAll('[data-gp^=lj-tab]')];
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), foc:ae && c.contains(ae) ? (ae.dataset.gp || ae.dataset.sk || '?') : '',
     tabs:tb.length, tabFit:tb.every(e => e.scrollWidth <= e.clientWidth + 1), tabTops:[...new Set(tb.map(e => Math.round(e.getBoundingClientRect().top/6)))].length,
     pts:m ? m.dataset.pts : null, rows:m ? [...m.children].map(e => e.dataset.md + e.dataset.tier).join() : null, got:m ? [...m.querySelectorAll('[data-got]')].map(e => e.dataset.got).join('') : null, rowFit:m ? [...m.children].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().height < 50) : null,
     pile:pb ? pb.dataset.open + pb.dataset.on + ' ' + pb.textContent : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=lj-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['lumber'] || null)`);
 const raw = q => q.evaluate(() => localStorage.getItem('wl-lumber-rec'));
 const src = fs.readFileSync('games-more.js', 'utf8'), a0 = src.indexOf("A.register('lumber'"), blk = src.slice(a0, src.indexOf('\n}});', a0));
 ok('no emoji or symbol characters in the Lumber Jump code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // an OLD record file from before this lap: 3 medal points (Top Chopper bronze, Grove Keeper silver)
 const OLD = JSON.stringify({bs:45, lg:297, g:9, sv:2, sk:'green', gb:65, gg:4, gd:5, gs:9, hb:20, hg:2, hk:1, ho:1});
 await p.evaluate(s => localStorage.setItem('wl-lumber-rec', s), OLD); await p.reload(); await p.waitForTimeout(5500);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged: 3 medal points, no Woodpile, nothing announced', r.st == 'ready' && r.mode == 'c' && r.mds == 'bs1,lg0,gb2,hb0,gs0,ho0' && r.mdPts == 3 && !r.pileOpen && !r.pileOn && !r.newMds.length && !r.newPile && r.skin == 'green' && !r.ban && !r.banQ.length && r.NEED_P == 6, r);
 ok('the record file was not rewritten by opening the game', (await raw(p)) === OLD);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the Medals page
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('the card has four tabs on one line that fit, and How to play still fits', c && c.tabs == 4 && c.tabFit && c.tabTops == 1 && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 await p.click('[data-gp=lj-tab3]'); await p.waitForTimeout(450); c = await card(p);
 ok('Medals page: six rows with the right steps, 3 of 18 points, the Woodpile shut, a Give up line, and the page fits', c && c.pts == '3' && c.rows == 'bs1,lg0,gb2,hb0,gs0,ho0' && c.got == '100000110000000000' && c.rowFit && /Medal points: 3 of 18/.test(c.txt) && c.pile == '00 Woodpile: 3 more points' && /Give up\./.test(c.txt) && /Top Chopper/.test(c.txt) && /Owl Friend/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 const seq = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); seq.push((await card(p)).foc); }
 ok('Tab goes round the four tabs and Got it, and skips the shut Woodpile button', seq.join() == 'lj-tab0,lj-tab1,lj-tab2,lj-tab3,lj-ok,lj-tab0', seq);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, not the game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('g'); await p.waitForTimeout(80); ok('G does nothing on the start screen of Lumber Jump', (await H('return g.st')) == 'ready' && !(await H('return g.gaveUp')));
 // Lumber Jump: two medals in one chop, with four other banners waiting
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:${Z}, score:72}); return 1`);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); r = await H('return g');
 ok('74 logs: no medal yet', r.score == 74 && !r.newMds.length && r.mdPts == 3 && r.rec.lg == 299, r);
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(60); r = await H('return g'); const bn = r.ban + '|' + r.banQ.join('|');
 ok('75 logs and 300 in all: silver Top Chopper and bronze Woodpile, both said, and no banner is lost', r.score == 75 && r.mds == 'bs2,lg1,gb2,hb0,gs0,ho0' && r.mdPts == 5 && r.newMds.join() == 'Silver medal: Top Chopper,Bronze medal: Woodpile' && /NEW BEST/.test(bn) && /SILVER MEDAL: TOP CHOPPER/.test(bn) && /BRONZE MEDAL: WOODPILE/.test(bn) && /75 LOGS/.test(bn) && /NEW LOOK: RANGER HAT/.test(bn) && !r.pileOpen, r);
 ok('the score is still one per log', (await p.evaluate(app+'.state.liveScore||0')) == 75);
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); ok('Lumber Jump itself has no Give up: G on its pause screen does nothing', r.paused && !r.canGive && (await H('return h.give()')) === false);
 await p.keyboard.press('g'); await p.waitForTimeout(80); r = await H('return g'); ok('the paused game still waits', r.st == 'ready' && r.paused && r.score == 75 && !r.gaveUp, r);
 await p.keyboard.press(' '); await p.waitForTimeout(100); await H('h.set({logs:[0,1,0,0,0,0,0,0,0], hats:0, side:1}); return 1'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000); r = await H('return g');
 ok('the end screen has a New line for the two medals', r.st == 'over' && r.endNew == 'New: 2 new medals' && r.rec.bs == 76 && r.rec.g == 10, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // Golden Grove: the tenth safe bird is the sixth medal point and opens the Woodpile
 const t0 = await tix();
 ok('the grove opens', (await H('return h.grove()')) === true); await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g'); ok('a new game forgets the last game\'s New line', !r.newMds.length && r.endNew == '', r);
 await H(`h.hold(1); h.set({logs:${Z}, exs:[3,0,0,0,0,0,0,0,0], gPts:10}); return 1`); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(80); r = await H('return g');
 ok('a bird left safe is still 5 points; the tenth one is bronze Bird Friend and opens the Woodpile, switched on', r.gPts == 15 && r.rec.gs == 10 && r.mds == 'bs2,lg1,gb2,hb0,gs1,ho0' && r.mdPts == 6 && r.pileOpen && r.pileOn && r.rec.wp === 1 && r.newPile && /BRONZE MEDAL: BIRD FRIEND/.test(r.ban + r.banQ.join()) && /NEW: THE WOODPILE/.test(r.ban + r.banQ.join()) && r.pileN == 3, r);
 await H(`h.set({logs:${Z}, exs:${Z}}); return 1`); for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(2200); r = await H('return g'); ok('the pile grows as you chop', r.pileN == 4 && r.gPts == 21, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 // Give up
 r = await H('h.pause(); const a = h.give(); return {a, g:h.gp()}'); ok('Give up is refused in the first moment of a pause', r.a === false && r.g.canGive && r.g.st == 'ready' && r.g.paused, r);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('g'); await p.waitForTimeout(80); r = await H('return g'); ok('G under an open card does nothing', r.helpOpen && r.st == 'ready' && r.paused, r); await p.keyboard.press('Escape'); await p.waitForTimeout(450);
 await p.keyboard.press('g'); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(80); r = await H('return g');   // 49v: Give up asks twice
 ok('G on the pause screen stops the grove game: not counted, the best it reached stays, the New line names the medal and the pile', r.st == 'over' && r.gaveUp && !r.paused && !r.resumed && r.mode == 'g' && r.rec.gg == 4 && r.rec.gb == 65 && r.why == 'You stopped this game' && r.endNew == 'New: Bronze medal: Bird Friend, and the Woodpile', r);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(120); r = await H('return g'); ok('the next press starts a new grove game', r.st == 'play' && r.gPts == 0 && !r.gaveUp && r.mode == 'g', r);
 await H(`h.hold(1); h.set({logs:${Z}, exs:${Z}, gPts:70}); return 1`); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Shift+G'); r = await H('return g'); ok('G during play does nothing', r.st == 'play' && r.gPts == 71 && r.rec.gb == 71, r);
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); r = await H('return g'); await p.mouse.click(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await p.waitForTimeout(80); await p.mouse.click(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await p.waitForTimeout(80); r = await H('return g');
 ok('a click on the Give up pill stops the game too, and the new best of 71 is kept', r.st == 'over' && r.gaveUp && r.rec.gb == 71 && r.rec.gg == 4 && r.mode == 'g', r);
 ok('the grove paid nothing and saved no game', (await tix()) == t0 && (await saved()) == 'null');
 await p.waitForTimeout(800); ok('back to Lumber Jump', (await H('return h.back()')) === true && (await H('return g.mode')) == 'c');
 // Owl Hollow has the same pill
 ok('the hollow opens', (await H('return h.hollow()')) === true); await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:${Z}, exs:${Z}}); return 1`); await p.keyboard.press('ArrowLeft');
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)}); await p.keyboard.press('g'); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(80); r = await H('return g');
 ok('G stops a paused hollow game, not counted', r.st == 'over' && r.gaveUp && r.mode == 'h' && r.rec.hg == 2 && r.rec.hb == 20, r);
 await p.waitForTimeout(800); await H('return h.back()');
 // the switch
 await H('h.helpK(3); return 1'); await p.waitForTimeout(450); c = await card(p);
 ok('Medals page now: 6 points, the Woodpile switch is on, the page fits', c && c.pts == '6' && c.pile == '11 Woodpile: on' && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=lj-pile]'); await p.waitForTimeout(450); c = await card(p); r = await H('return g'); ok('a click switches the Woodpile off (the medals stay)', c.pile == '10 Woodpile: off' && !r.pileOn && r.pileOpen && r.rec.wp === 0 && r.mdPts == 6, [c.pile, r.rec]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); await p.keyboard.press('Enter'); await p.waitForTimeout(450); const c2 = await card(p); r = await H('return g');
 ok('Tab reaches the switch and Enter puts it on again, the focus stays', c.foc == 'lj-pile' && c2 && c2.pile == '11 Woodpile: on' && c2.foc == 'lj-pile' && r.pileOn && r.rec.wp === 1, [c.foc, c2 && c2.pile, c2 && c2.foc]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // a waiting Lumber Jump game, a reload
 await p.keyboard.press(' '); await p.waitForTimeout(120); await H(`h.hold(1); h.set({logs:${Z}}); return 1`); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowLeft'); await H('h.set({logs:[0,0,1,0,-1,0,0,1,0]}); return 1');
 await p.keyboard.press('Enter'); await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const snap = await saved(); ok('the snapshot has the same seven fields as before', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'hats,logs,score,side,sv,time,v'; } catch(e) { return false; } })(), snap);
 const recNow = JSON.parse(await raw(p)); ok('the record file only gained wp (and rb, the best rhythm, since 49v)', Object.keys(recNow).filter(k => k != 'rb').sort().join() == 'bs,g,gb,gd,gg,gs,hb,hg,hk,ho,lg,sk,sv,wp' && recNow.g >= 10 && recNow.bs == 76 && recNow.gb == 71 && recNow.hb == 20, recNow);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); r = await H('return g');
 ok('after a reload the game waits, the medals and the Woodpile are kept, nothing is announced again', r.st == 'ready' && r.resumed && r.score == 4 && r.logs.join() == '0,0,1,0,-1,0,0,1,0' && r.mdPts == 6 && r.pileOn && r.rec.wp === 1 && !r.newMds.length && !r.ban && !r.banQ.length, r);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-lumber-rec', '{not json')); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone: an unreadable record file gives no medal and is not written over', r.recBad && r.mdPts == 0 && !r.pileOpen && (await raw(q)) === '{not json', r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page fits the screen with no medals', c && c.l >= -1 && c.r <= c.iw + 1 && c.pts == '0' && c.tabs == 4 && c.tabFit && c.tabTops == 1 && c.rowFit && /Woodpile: 6 more points/.test(c.pile) && !/press G/.test(c.txt), c);
 await q.tap('[data-gp=lj-ok]'); await q.waitForTimeout(300); await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(600);
 // old records full of gold: the Woodpile is open but left off, and nothing is announced
 const OLD2 = JSON.stringify({bs:160, lg:7000, g:90, sv:2, sk:'green', gb:120, gg:40, gd:50, gs:200, hb:120, hg:30, hk:90, ho:160});
 await q.evaluate(s => { localStorage.setItem('wl-lumber-rec', s); }, OLD2); await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); B = await box(q); r = await HM('return g');
 ok('phone: old records with 18 points open the Woodpile but leave it off; the file is not rewritten', r.mdPts == 18 && r.pileOpen && !r.pileOn && !r.newMds.length && !r.ban && (await raw(q)) === OLD2, r);
 await HM('h.help(3); return 1'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page with six gold medals fits', c && c.l >= -1 && c.r <= c.iw + 1 && c.pts == '18' && c.got == '1'.repeat(18) && c.rowFit && c.pile == '10 Woodpile: off', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=lj-pile]'); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: a tap switches the Woodpile on', r.pileOn && r.rec.wp === 1 && r.rec.bs == 160, r.rec);
 await q.tap('[data-gp=lj-ok]'); await q.waitForTimeout(300);
 ok('the grove opens on the phone', (await HM('return h.grove()')) === true); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(150); await HM(`h.hold(1); h.set({logs:${Z}, exs:${Z}, gPts:0}); return 1`); await q.touchscreen.tap(...at(B, 100, 300)); await q.waitForTimeout(100);
 r = await HM('return g'); await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(450); r = await HM('return g'); ok('phone: the pause button pauses the grove', r.paused && r.canGive, r);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await q.waitForTimeout(100); await q.touchscreen.tap(...at(B, r.BK.x + r.BK.w/2, r.BK.y + r.BK.h/2)); await q.waitForTimeout(100); r = await HM('return g'); ok('phone: a tap on Give up stops the game, the best of 120 stays', r.st == 'over' && r.gaveUp && r.rec.gb == 120 && r.rec.gg == 40, r);
 await q.waitForTimeout(800); if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
