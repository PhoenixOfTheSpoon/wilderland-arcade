// Games Polish, lap 3: Mossy Leap (43y). Trail stars (1 to 3 per trail, they only go up), the Snow Hat look earned with 8 stars, K opens the card,
// Tab / Shift+Tab + Enter / Space on the card's buttons, the trail end screen opens the trail page, old records, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.plat, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('platformer')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pl-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pl-ok]').getBoundingClientRect(), ae = document.activeElement, sk = [...k.querySelectorAll('[data-sk]')], st = k.querySelector('[data-gp=pl-stars]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tabs:k.querySelectorAll('[data-tab]').length,
     foc:ae && k.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.sk ? 'sk-' + ae.dataset.sk : ae.dataset.gp || '?') : '', ring:ae && k.contains(ae) ? ae.style.boxShadow : '',
     looks:sk.map(e => e.dataset.sk + e.dataset.open).join(), lookTxt:sk.map(e => e.textContent).join('|'), oneRow:sk.length ? sk.every(e => Math.abs(e.getBoundingClientRect().top - sk[0].getBoundingClientRect().top) < 1 && e.getBoundingClientRect().left >= r.left && e.getBoundingClientRect().right <= r.right + .5 && e.scrollWidth <= e.clientWidth + 1) : null,
     stars:st ? [...st.children].map(e => e.dataset.st).join('') : null, sum:st ? st.dataset.sum : null}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pl-card]'));
 const lsRec = q => q.evaluate(() => JSON.parse(localStorage.getItem('wl-plat-rec') || '{}'));
 const tix = () => p.evaluate(app+'.state.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['platformer'] || null)`);
 const bans = r => r.ban + '|' + r.banQ.join('|'), key = async (q, k, ms) => { await q.keyboard.press(k); await q.waitForTimeout(ms || 160); };
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('platformer'"), src.indexOf('// =====', src.indexOf("A.register('platformer'")));
 ok('no emoji or symbol characters in the Mossy Leap code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/platformer:"The arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line names the stars and the K key in plain words', /stars/.test(tip) && /K opens/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // records from before this build: no star field
 await p.evaluate(() => localStorage.setItem('wl-plat-rec', JSON.stringify({bs:2500, lv:4, cn:40, lc:5, g:3, sk:'scarf', tb:570, tl:2, ts:1, tg:1})));
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 const lv2 = await H('return h.lv2()'), flag = i => { const y = lv2[i].findIndex(row => row.includes('F')); return {x:lv2[i][y].indexOf('F')*28 + 4, y:y*28}; }, nCoins = i => lv2[i].join('').split('o').length - 1;
 const toFlag = async i => { const f = flag(i); await H(`h.set({x:${f.x}, y:${f.y}, vx:0, vy:0}); return 1`); await p.waitForTimeout(220); };
 ok('old records load: no stars yet, the scarf is on, five looks with the Snow Hat locked', r.st == 'ready' && r.starSum == 0 && r.stars.join('') == '00000' && r.skin == 'scarf' && r.looks == 'plain1,scarf1,cap0,gold0,hat0,crown0' && r.HAT_NEED == 8 && r.open, r);
 // K opens the card; the keyboard works in it
 await key(p, 'k'); c = await card(p); r = await H('return g');
 ok('K opens How to play on the start screen, no game starts', c && r.helpPg == 0 && r.st == 'ready', r);
 ok('the first page fits, five looks on one line, the hat says what it needs', c && c.sh <= c.ch + 1 && c.okVis && c.oneRow && c.looks == 'plain1,scarf1,cap0,gold0,hat0,crown0' && /8 trail stars/.test(c.lookTxt) && /K opens this card/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await key(p, 'Tab'); c = await card(p); ok('Tab goes to the first tab and shows a ring', c.foc == 'tab0' && /217|D9624F/i.test(c.ring), c);
 await key(p, 'Tab'); c = await card(p); ok('Tab again: the High Trail tab', c.foc == 'tab1', c.foc);
 await key(p, 'Enter', 220); c = await card(p); r = await H('return g'); ok('Enter presses it: the High Trail page, the card stays and the focus stays on that tab', c && r.helpPg == 1 && c.foc == 'tab1' && r.kbFoc, c && c.foc);
 ok('the High Trail page fits and shows five trails without stars', c.sh <= c.ch + 1 && c.okVis && c.stars == '00000' && c.sum == '0' && /Up to 3 per trail/.test(c.txt) && /8 stars earn the Snow Hat/.test(c.txt) && /small hop/.test(c.txt) && /bugs walk faster/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(150); c = await card(p); ok('Shift+Tab goes back to the first tab', c.foc == 'tab0', c.foc);
 await key(p, ' ', 220); c = await card(p); r = await H('return g'); ok('Space presses it: the first page again, still open', c && r.helpPg == 0 && c.foc == 'tab0', c && c.foc);
 await key(p, 'Tab'); await key(p, 'Tab'); await key(p, 'Tab'); /* 47k: a third tab */ c = await card(p); ok('Tab reaches the first look', c.foc == 'sk-plain', c.foc);
 await key(p, 'Enter', 220); c = await card(p); r = await H('return g'); ok('Enter puts the look on, the card stays', c && r.skin == 'plain' && (await lsRec(p)).sk == 'plain' && c.foc == 'sk-plain', r.skin);
 await key(p, 'Tab'); await key(p, ' ', 220); c = await card(p); r = await H('return g'); ok('Tab and Space: the Red Scarf', c && r.skin == 'scarf' && c.foc == 'sk-scarf', [r.skin, c && c.foc]);
 await key(p, 'Tab'); c = await card(p); ok('locked looks are skipped: next is Got it', c.foc == 'pl-ok', c.foc);
 await key(p, 'Tab'); c = await card(p); ok('Tab wraps around to the first tab', c.foc == 'tab0', c.foc);
 await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(150); await key(p, 'Enter', 220); r = await H('return g'); ok('Enter on Got it closes the card and starts nothing', !(await hasCard(p)) && r.st == 'ready' && !r.kbFoc, r.st);
 await key(p, 'K'); await key(p, 'Enter', 220); r = await H('return g'); ok('capital K opens it, Enter with nothing in focus closes it', !(await hasCard(p)) && r.st == 'ready');
 await key(p, 'k'); ok('K opens', await hasCard(p)); await key(p, 'k'); ok('K closes', !(await hasCard(p)));
 await key(p, 'k'); await key(p, 'Tab'); await p.click('[data-tab="1"]'); await p.waitForTimeout(200); ok('a mouse click on a tab turns the page', (await H('return g.helpPg')) == 1 && (await hasCard(p)));
 await key(p, ' ', 220); r = await H('return g'); ok('Space after a mouse click closes the card as before', !(await hasCard(p)) && r.st == 'ready', r.st);
 await key(p, 'k'); await key(p, 'Escape'); ok('Escape closes the card, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'platformer');
 const t0 = await tix(), sv0 = await saved();
 // the trail: stars
 await key(p, 'h', 300); r = await H('return g'); ok('H starts the trail', r.st == 'play' && r.trail && r.lvl == 0 && r.lvCoins == nCoins(0) && !r.tHit, r);
 const px = (x, y) => p.evaluate(([x, y]) => { const cv = document.querySelector('[data-gp=pl-wrap] canvas'), k = cv.width/560, d = cv.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data; return [d[0], d[1], d[2]].join(); }, [x, y]);
 ok('the trail shows a coin counter pill (cream while coins are left)', (await px(80, 46)) == '251,247,238', await px(80, 46));
 await H(`h.set({coins:${nCoins(0)}}); return 1`); await p.waitForTimeout(120); ok('the pill turns gold when every coin is taken', (await px(80, 46)) == '246,212,90', await px(80, 46)); await H('h.set({coins:0}); return 1');
 await key(p, 'k'); ok('K does nothing during play', !(await hasCard(p)) && (await H('return g.st')) == 'play' && !(await H('return g.paused')));
 await toFlag(0); r = await H('return g');
 ok('trail 1 with no coins and no lost life: 2 stars, shown and saved', r.lvl == 1 && r.stars.join('') == '20000' && r.starShow && r.starShow.n == 2 && r.starShow.up && (await lsRec(p)).tst.join('') == '20000' && /TRAIL 1 DONE/.test(bans(r)), r);
 await p.waitForTimeout(700); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('h.set({inv:0, y:400}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ok('a lost life on trail 2 is remembered', r.lvl == 1 && r.lives == 2 && r.tHit, r);
 await H('h.set({coins:0}); return 1'); await toFlag(1); r = await H('return g'); ok('trail 2 after a lost life, coins missing: 1 star; the next trail starts clean', r.lvl == 2 && r.stars.join('') == '21000' && r.starShow.n == 1 && !r.tHit, r);
 await H(`h.set({coins:${nCoins(2)}}); return 1`); await toFlag(2); r = await H('return g'); ok('trail 3 with every coin and no lost life: 3 stars, no hat yet (6 stars)', r.lvl == 3 && r.stars.join('') == '21300' && r.starShow.n == 3 && r.starSum == 6 && r.skin == 'scarf', r);
 await p.waitForTimeout(950); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await toFlag(3); r = await H('return g');
 ok('trail 4: 8 stars earn the Snow Hat, it is put on and a banner says so', r.lvl == 4 && r.starSum == 8 && r.skin == 'hat' && r.rec.sk == 'hat' && /NEW LOOK: SNOW HAT/.test(bans(r)) && r.looks == 'plain1,scarf1,cap0,gold0,hat1,crown0' && (await lsRec(p)).sk == 'hat', r);
 await H('h.set({x:6*28, y:198, vx:0, vy:0, inv:0}); return 1'); await p.waitForTimeout(3200); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await toFlag(4); r = await H('return g'); ok('trail 5: round 2 starts', r.lvl == 5 && r.stars.join('') == '21322' && /ROUND 2/.test(bans(r)), r);
 await H(`h.set({coins:${nCoins(0)}}); return 1`); await toFlag(0); r = await H('return g'); ok('trail 1 again in round 2 with every coin: its stars go up to 3', r.lvl == 6 && r.stars.join('') == '31322' && r.starShow.up, r);
 await toFlag(1); r = await H('return g'); ok('trail 2 again without a lost life: 1 star becomes 2', r.lvl == 7 && r.stars.join('') == '32322', r);
 await toFlag(2); r = await H('return g'); ok('trail 3 again with fewer stars: the 3 stars are kept', r.lvl == 8 && r.stars.join('') == '32322' && r.starShow.n == 2 && !r.starShow.up && (await lsRec(p)).tst.join('') == '32322', r);
 // pause + K, the end screen
 await key(p, 'Enter'); ok('Enter pauses', await H('return g.paused')); await key(p, 'k', 220); c = await card(p); r = await H('return g');
 ok('K in a pause opens the High Trail page with the stars', c && r.helpPg == 1 && c.stars == '32322' && c.sum == '12' && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await key(p, 'Escape'); r = await H('return g'); ok('Escape leaves the card, still paused', !(await hasCard(p)) && r.paused && r.st == 'play');
 await key(p, 'Enter'); await p.waitForTimeout(800); await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1200); r = await H('return g');
 ok('trail game over', r.st == 'over' && r.trail && r.overT == 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(350); r = await H('return g'); ok('How to play on the trail end screen opens the High Trail page', (await hasCard(p)) && r.helpPg == 1, r.helpPg);
 await key(p, 'Escape'); await p.click('[data-gp=pl-wrap] canvas', {position:{x:5, y:5}}).catch(()=>{}); await p.waitForTimeout(200);
 r = await H('return g'); if (r.st != 'over') { await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1200); r = await H('return g'); }
 ok('the trail paid nothing and saved nothing', (await tix()) == t0 && (await saved()) == sv0, [await tix(), t0]);
 // Mossy Leap as before
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(300); r = await H('return g'); ok('back to Mossy Leap', r.st == 'play' && !r.trail && r.lvl == 0 && r.score == 0, r);
 await H('h.set({x:38*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(220); r = await H('return g');
 ok('Mossy Leap has no coin pill', !['251,247,238', '246,212,90'].includes(await px(80, 46)), await px(80, 46));
 ok('a Mossy Leap level gives 500 points and no stars', r.lvl == 1 && r.score == 500 && !r.starShow && r.stars.join('') == '32322' && r.rec.lc == 6, r);
 await key(p, 'Enter'); const mid = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await saved();
 ok('a paused Mossy Leap game is saved with the same fields as before', (() => { try { const o = JSON.parse(snap); return Object.keys(o).sort().join() == 'lives,lvl,rc,rk,rl,score,total,v' && o.lvl == 1 && o.score == mid.score; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); B = await box(p); r = await H('return g');
 ok('after a reload: the saved game waits, the stars and the hat are kept', r.st == 'ready' && r.skip && r.lvl == 1 && r.score == mid.score && r.lives == mid.lives && r.stars.join('') == '32322' && r.skin == 'crown' && r.rec.bs == 2500 && r.rec.cn == 40, r);
 await key(p, 'k', 220); c = await card(p); r = await H('return g'); ok('K on the saved-game screen opens the card and starts nothing; the hat can be picked', c && r.st == 'ready' && r.skip && c.looks == 'plain1,scarf1,cap0,gold0,hat1,crown1' && c.oneRow && c.sh <= c.ch + 1 && /Snow Hat/.test(c.lookTxt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await key(p, 'Escape'); await key(p, ' ', 300); r = await H('return g'); ok('Space continues the saved game', r.st == 'play' && !r.trail && r.lvl == 1 && r.score == mid.score, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone; a broken star field is read as no stars for the bad entries and nothing breaks
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-plat-rec', JSON.stringify({bs:2500, lv:4, cn:40, lc:5, g:3, sk:'hat', tst:[9, -1, 2.7, 'a']})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: a broken star list is read safely (only the good entry counts), the unearned hat is not worn', r.st == 'ready' && r.stars.join('') == '00200' && r.skin == 'plain' && r.rec.bs == 2500, r);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); c = await card(q);
 ok('phone: the card is inside the screen with five looks on one line', c && c.l >= -1 && c.r <= c.iw + 1 && c.oneRow && c.looks == 'plain1,scarf1,cap0,gold0,hat0,crown0', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.evaluate(() => document.querySelector('[data-tab="1"]').click()); await q.waitForTimeout(300); c = await card(q); ok('phone: the High Trail page shows the stars', c && c.stars == '00200' && c.sum == '2' && c.l >= -1 && c.r <= c.iw + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.evaluate(() => document.querySelector('[data-gp=pl-ok]').click()); await q.waitForTimeout(200);
 r = await lsRec(q); ok('phone: nothing was lost from the old records', r.bs == 2500 && r.lv == 4 && r.cn == 40 && r.lc == 5 && r.g == 3, r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
