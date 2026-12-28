// Games Polish, lap 4: Mossy Leap (45o). High Trail medals read from the stars players already have (bronze 5, silver 9, gold 12), the Crown look for gold,
// each star in its own place with a label, the 'no lost life' star pill, EVERY COIN, the medal on the High Trail button, old records, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.plat, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('platformer')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=pl-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/560, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=pl-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=pl-ok]').getBoundingClientRect(), ae = document.activeElement, sk = [...k.querySelectorAll('[data-sk]')], st = k.querySelector('[data-gp=pl-stars]'), md = k.querySelector('[data-gp=pl-tmed]'), mr = md && md.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     foc:ae && k.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.sk ? 'sk-' + ae.dataset.sk : ae.dataset.gp || '?') : '', ring:ae && k.contains(ae) ? ae.style.boxShadow : '',
     looks:sk.map(e => e.dataset.sk + e.dataset.open).join(), lookTxt:sk.map(e => e.textContent).join('|'), oneRow:sk.length ? sk.every(e => Math.abs(e.getBoundingClientRect().top - sk[0].getBoundingClientRect().top) < 1 && e.getBoundingClientRect().left >= r.left && e.getBoundingClientRect().right <= r.right) : null,
     lookFit:sk.every(e => e.scrollWidth <= e.clientWidth + 1),
     stars:st ? [...st.children].map(e => e.dataset.st).join('') : null, sum:st ? st.dataset.sum : null, medal:md ? md.dataset.medal : null, medIn:md ? mr.left >= r.left && mr.right <= r.right && mr.width > 60*r.width/548 : null, medTxt:md ? md.textContent : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=pl-card]'));
 const lsRaw = q => q.evaluate(() => localStorage.getItem('wl-plat-rec')), lsRec = async q => JSON.parse((await lsRaw(q)) || '{}');
 const tix = () => p.evaluate(app+'.state.tickets'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['platformer'] || null)`);
 const bans = r => r.ban + '|' + r.banQ.join('|'), key = async (q, k, ms) => { await q.keyboard.press(k); await q.waitForTimeout(ms || 160); };
 const src = fs.readFileSync('games-more2.js', 'utf8'), blk = src.slice(src.indexOf("A.register('platformer'"), src.indexOf('// =====', src.indexOf("A.register('platformer'")));
 ok('no emoji or symbol characters in the Mossy Leap code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 const html = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'), tip = (html.match(/platformer:"The arrow keys[^"]*"/) || [''])[0];
 ok('the Tips line names the medals and the Crown in plain words', /bronze at 5, silver at 9, gold at 12/.test(tip) && /Crown/.test(tip) && !/\\u|[^\x00-\x7F]/.test(tip), tip);
 // records from before this build: 9 stars, no medal field anywhere
 const OLD = JSON.stringify({bs:2500, lv:4, cn:40, lc:5, g:3, sk:'hat', tb:570, tl:2, ts:1, tg:1, tst:[2,2,2,2,1]});
 await p.evaluate(s => localStorage.setItem('wl-plat-rec', s), OLD);
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c;
 const lv2 = await H('return h.lv2()'), flag = i => { const y = lv2[i].findIndex(row => row.includes('F')); return {x:lv2[i][y].indexOf('F')*28 + 4, y:y*28}; }, nCoins = i => lv2[i].join('').split('o').length - 1;
 const coinAt = i => { const y = lv2[i].findIndex(row => row.includes('o')); return {x:lv2[i][y].indexOf('o')*28 + 4, y:y*28 + 1}; };
 const toFlag = async i => { const f = flag(i); await H(`h.set({x:${f.x}, y:${f.y}, vx:0, vy:0}); return 1`); await p.waitForTimeout(220); };
 const px = (x, y) => p.evaluate(([x, y]) => { const cv = document.querySelector('[data-gp=pl-wrap] canvas'), k = cv.width/560, d = cv.getContext('2d').getImageData(Math.round(x*k), Math.round(y*k), 1, 1).data; return [d[0], d[1], d[2]].join(); }, [x, y]);
 ok('old records load: 9 old stars are a silver medal, the hat stays on, six looks with the Crown locked', r.st == 'ready' && r.starSum == 9 && r.medT == 2 && !r.crown && r.skin == 'hat' && r.looks == 'plain1,scarf1,cap0,gold0,hat1,crown0' && r.TMED.join() == '5,9,12' && r.medLine == 'Silver medal. Gold at 12 stars.', r);
 ok('the old record file is not rewritten by loading', (await lsRaw(p)) == OLD, await lsRaw(p));
 ok('the High Trail button shows the silver medal', (await px(r.TB.x + r.TB.w - 17 - 5.5, r.TB.y + 20)) == '201,206,214', await px(r.TB.x + r.TB.w - 17 - 5.5, r.TB.y + 20));
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await key(p, 'k'); c = await card(p);
 ok('the first page fits, six looks on one line inside their buttons, the Crown says what it needs', c && c.sh <= c.ch + 1 && c.okVis && c.oneRow && c.lookFit && c.looks == 'plain1,scarf1,cap0,gold0,hat1,crown0' && /Gold medal/.test(c.lookTxt) && /Snow Hat and the Crown/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 for (const want of ['tab0', 'tab1', 'tab2' /* 47k */, 'sk-plain', 'sk-scarf', 'sk-hat', 'pl-ok', 'tab0']) { await key(p, 'Tab'); c = await card(p); ok('Tab reaches ' + want + ' (the locked Crown is skipped)', c.foc == want && /217|D9624F/i.test(c.ring), c.foc); }
 await key(p, 'Tab'); await key(p, 'Enter', 240); c = await card(p); r = await H('return g');
 ok('the High Trail page fits and shows the medals: silver held, the stars as before', c && r.helpPg == 1 && c.sh <= c.ch + 1 && c.okVis && c.medal == '2' && c.medIn && /Silver medal/.test(c.medTxt) && c.stars == '22221' && c.sum == '9' && /5, 9 and 12 stars are the bronze, silver and gold medal/.test(c.txt) && /gold earns the Crown look/.test(c.txt) && /no points or tickets/.test(c.txt) && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await key(p, 'Escape'); ok('Escape closes the card, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'platformer');
 const t0 = await tix(), sv0 = await saved();
 // the trail
 await key(p, 'h', 300); r = await H('return g'); ok('H starts the trail', r.st == 'play' && r.trail && r.lvl == 0 && !r.tHit && r.newMed == 0, r);
 ok('the star pill is gold while no life is lost on this trail', (await px(108, 54)) == '246,212,90', await px(108, 54));
 { const q = coinAt(0); await H(`h.set({coins:${nCoins(0) - 1}, x:${q.x}, y:${q.y}, vx:0, vy:0}); return 1`); await p.waitForTimeout(150); r = await H('return g'); }
 ok('taking the last coin of a trail says EVERY COIN', r.coins == nCoins(0) && r.pops.includes('EVERY COIN') && r.pops.includes('+10'), r.pops);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await toFlag(0); r = await H('return g');
 ok('trail 1 with every coin and no lost life: all three places lit, 10 stars, still silver, no medal banner', r.lvl == 1 && r.stars.join('') == '32221' && r.starShow.n == 3 && r.got.join('') == '111' && r.medT == 2 && r.newMed == 0 && !/MEDAL/.test(bans(r)), r);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await H('h.set({inv:0, y:400}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ok('a lost life on trail 2', r.lvl == 1 && r.lives == 2 && r.tHit, r);
 ok('the star pill turns grey after a lost life', (await px(108, 54)) == '216,210,194', await px(108, 54));
 await toFlag(1); r = await H('return g');
 ok('trail 2 after a lost life without the coins: only the flag place is lit, the old 2 stars are kept', r.lvl == 2 && r.got.join('') == '100' && r.starShow.n == 1 && r.stars.join('') == '32221' && !r.tHit, r);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H(`h.set({coins:${nCoins(2)}}); return 1`); await toFlag(2); r = await H('return g'); ok('trail 3 perfect: 11 stars, still silver', r.lvl == 3 && r.starSum == 11 && r.medT == 2 && r.skin == 'hat', r);
 await H(`h.set({coins:${nCoins(3)}}); return 1`); await toFlag(3); r = await H('return g');
 ok('trail 4 perfect: 12 stars are the gold medal, the Crown is put on and a banner says so', r.lvl == 4 && r.starSum == 12 && r.medT == 3 && r.crown && r.newMed == 3 && r.skin == 'crown' && r.rec.sk == 'crown' && /GOLD MEDAL AND THE CROWN/.test(bans(r)) && r.looks == 'plain1,scarf1,cap0,gold0,hat1,crown1', r);
 ok('the record file gained no field', Object.keys(await lsRec(p)).sort().join() == Object.keys(JSON.parse(OLD)).sort().join() && (await lsRec(p)).sk == 'crown' && (await lsRec(p)).tst.join('') == '32331', await lsRec(p));
 await p.waitForTimeout(600); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.set({x:6*28, y:198, vx:0, vy:0, inv:0}); return 1'); await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await key(p, 'Enter'); ok('Enter pauses', await H('return g.paused')); await key(p, 'k', 220); c = await card(p);
 ok('K in a pause: the High Trail page shows the gold medal and fits', c && c.medal == '3' && /Gold medal/.test(c.medTxt) && c.sh <= c.ch + 1 && c.stars == '32331', c);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await key(p, 'Escape'); await key(p, 'Enter'); await p.waitForTimeout(800); await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1300); r = await H('return g');
 ok('trail game over: the end screen names the new medal', r.st == 'over' && r.trail && r.overT == 0 && r.newMed == 3 && r.medLine == 'Gold medal. That is every medal.', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('the trail paid nothing and saved nothing', (await tix()) == t0 && (await saved()) == sv0, [await tix(), t0]);
 // a worse trail game lowers nothing
 await key(p, ' ', 300); r = await H('return g'); ok('Space plays the trail again, the new-medal note is cleared', r.st == 'play' && r.trail && r.lvl == 0 && r.newMed == 0, r);
 await H('h.set({inv:0, y:400}); return 1'); await p.waitForTimeout(1300); await toFlag(0); r = await H('return g');
 ok('a worse trail lowers no star, no medal and not the Crown', r.got.join('') == '100' && r.stars.join('') == '32331' && r.medT == 3 && r.skin == 'crown' && r.newMed == 0, r);
 await H('h.set({lives:1, inv:0, y:400}); return 1'); await p.waitForTimeout(1300); r = await H('return g'); ok('game over again', r.st == 'over' && r.medLine == 'Gold medal. That is every medal.', r);
 // Mossy Leap as before
 await p.mouse.click(...at(B, r.TB.x + r.TB.w/2, r.TB.y + r.TB.h/2)); await p.waitForTimeout(300); r = await H('return g'); ok('back to Mossy Leap', r.st == 'play' && !r.trail && r.lvl == 0 && r.score == 0, r);
 ok('Mossy Leap has no star pill', !['246,212,90', '216,210,194'].includes(await px(108, 54)), await px(108, 54));
 await H('h.set({x:38*28 + 4, y:7*28, vx:0, vy:0}); return 1'); await p.waitForTimeout(220); r = await H('return g');
 ok('a Mossy Leap level gives 500 points, no stars and no medal', r.lvl == 1 && r.score == 500 && !r.starShow && r.stars.join('') == '32331' && r.rec.lc == 6 && r.newMed == 0, r);
 await key(p, 'Enter'); const mid = await H('return g'); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); const snap = await saved();
 ok('a paused Mossy Leap game is saved with the same fields as before', (() => { try { const o = JSON.parse(snap); return Object.keys(o).sort().join() == 'lives,lvl,rc,rk,rl,score,total,v' && o.lvl == 1 && o.score == mid.score; } catch(e) { return false; } })(), snap);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); await quiet(p); B = await box(p); r = await H('return g');
 ok('after a reload: the saved game waits, the stars, the gold medal and the Crown are kept', r.st == 'ready' && r.skip && r.lvl == 1 && r.score == mid.score && r.lives == mid.lives && r.stars.join('') == '32331' && r.medT == 3 && r.skin == 'crown' && r.rec.bs == 2500 && r.rec.cn == 40, r);
 await key(p, 'k', 220); c = await card(p); ok('the card shows six looks, the Crown open and picked', c && c.looks == 'plain1,scarf1,cap0,gold0,hat1,crown1' && c.oneRow && c.lookFit && c.sh <= c.ch + 1 && /Crown/.test(c.lookTxt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-sk=hat]'); await p.waitForTimeout(200); r = await H('return g'); ok('another look can be picked', r.skin == 'hat' && (await lsRec(p)).sk == 'hat', r.skin);
 await p.click('[data-sk=crown]'); await p.waitForTimeout(200); r = await H('return g'); ok('and the Crown again', r.skin == 'crown' && (await lsRec(p)).sk == 'crown', r.skin);
 await key(p, 'Escape'); await key(p, ' ', 300); r = await H('return g'); ok('Space continues the saved game', r.st == 'play' && !r.trail && r.lvl == 1 && r.score == mid.score, r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('no page errors on desktop', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone; a Crown that was never earned is not worn
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-plat-rec', JSON.stringify({bs:2500, lv:4, cn:40, lc:5, g:3, sk:'crown', tst:[2, 2, 1]})));
 await quiet(q); await open(q, M.app); await quiet(q); B = await box(q); r = await HM('return g');
 ok('phone: 5 stars are bronze; a Crown that is not earned is not worn and the record is left alone', r.st == 'ready' && r.starSum == 5 && r.medT == 1 && r.skin == 'plain' && r.rec.sk == 'crown' && r.medLine == 'Bronze medal. Silver at 9 stars.', r);
 await q.touchscreen.tap(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await q.waitForTimeout(450); c = await card(q);
 ok('phone: the card is inside the screen with six looks on one line', c && c.l >= -1 && c.r <= c.iw + 1 && c.oneRow && c.lookFit && c.looks == 'plain1,scarf1,cap0,gold0,hat0,crown0', c);
 if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
 await q.evaluate(() => document.querySelector('[data-tab="1"]').click()); await q.waitForTimeout(300); c = await card(q); ok('phone: the High Trail page shows the bronze medal inside the card', c && c.medal == '1' && c.medIn && c.stars == '22100' && c.l >= -1 && c.r <= c.iw + 1, c);
 if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
 await q.evaluate(() => document.querySelector('[data-gp=pl-ok]').click()); await q.waitForTimeout(200);
 r = await lsRec(q); ok('phone: nothing was lost from the old records', r.bs == 2500 && r.lv == 4 && r.cn == 40 && r.lc == 5 && r.g == 3 && r.tst.join('') == '221', r);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
