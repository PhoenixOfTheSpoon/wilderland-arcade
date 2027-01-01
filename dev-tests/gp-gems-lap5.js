// Games Polish, lap 5: Gem Match (47f). Six medals read from the records players already have, a Medals page (the card's fourth tab),
// the Slate Tray for 6 medal points (`tr` is the only new record field), five banners can wait.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.gems, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('gems')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=gm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=gm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=gm-ok]').getBoundingClientRect(), ae = document.activeElement, tabs = [...c.querySelectorAll('[data-gp^=gm-tab]')], rows = [...c.querySelectorAll('[data-gp=gm-meds] [data-md]')], sw = c.querySelector('[data-gp=gm-tray]'), mp = c.querySelector('[data-gp=gm-mpts]');
   return {isCard:k.tagName == 'DIV' && k.style.borderRadius == '16px', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, b:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     inCard:!!ae && c.contains(ae), foc:ae && ae.dataset ? (ae.dataset.gp || ae.dataset.sk || '') : '', focGo:ae && ae.dataset ? (ae.dataset.go || (ae.dataset.gp == 'gm-ok' ? 'ok' : '')) : '',
     nTab:tabs.length, tabTops:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length, tabFit:tabs.every(e => e.scrollWidth <= e.clientWidth + 1),
     rows:rows.map(e => e.dataset.md + ':' + e.dataset.m + ':' + e.dataset.v).join(), tiers:rows.map(e => [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('')).join(), rowFit:rows.every(e => e.scrollWidth <= e.clientWidth + 1 && e.firstChild.scrollWidth <= e.firstChild.clientWidth + 1 && e.lastChild.scrollWidth <= e.lastChild.clientWidth + 1),
     pts:mp ? mp.dataset.pts : null, sw:sw ? sw.dataset.open + sw.dataset.on + ':' + sw.textContent : null, pic:!!c.querySelector('[data-gp=gm-tpic]'), mbad:!!c.querySelector('[data-gp=gm-mbad]'),
     nGo:[...c.querySelectorAll('button')].filter(e => e.dataset.go == '1' || e.dataset.gp == 'gm-ok').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=gm-card]'));
 const settle = async (q, HH) => { for (let i=0;i<50;i++) { await q.waitForTimeout(120); const r = await HH('return [g.anim, g.st]'); if (r[0] <= 0 || r[1] != 'play') break; } await q.waitForTimeout(80); };
 const live = () => p.evaluate(app+'.state.liveScore||0'), tix = () => p.evaluate(app+'.state.tickets'), saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['gems'] || null)`);
 const three = kind => { const m = [...Array(8)].map((_, y) => [...Array(8)].map((_, x) => (x + 2*y) % 5)); m[7][1] = 4; return m.map(r => r.map(k => (k + kind + 1) % 5)); };
 const setB = (HH, m, extra) => HH('h.set(' + JSON.stringify(Object.assign({k:m}, extra || {})) + '); return 1');
 const sw = HH => HH('return h.swap([2,6],[2,7])');
 const raw = q => q.evaluate(() => localStorage.getItem('wl-gems-rec'));
 const bans = async (q, HH, ms) => { const seen = []; for (let i=0;i<ms/150;i++) { const r = await HH('return [g.ban].concat(g.banQ)'); for (const s of r) if (s && !seen.includes(s)) seen.push(s); await q.waitForTimeout(150); } return seen; };
 const quizOff = async (q, HH) => { let r = await HH('return g.st'); if (r == 'quiz') { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await q.waitForTimeout(800); } };
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('gems'"), src.indexOf("A.register('maze'") - 300);
 ok('no emoji or symbol characters in the Gem Match code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // a record file from before this build: five medal points
 const OLD = JSON.stringify({bs:4000, bl:2, bc:4, gm:600, sp:9, g:5, sk:'frost', od:[3,2,2,1,1,1,1,1,1,1], og:14, ow:11, rb:1200, rc:2, rg:3, rf:3});
 await p.evaluate(s => localStorage.setItem('wl-gems-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('old records load unchanged: five medal points, nothing announced, the tray shut and the old tray drawn', r.st == 'ready' && r.md.join() == '1,1,1,1,1,0' && r.mpts == 5 && r.md0.join() == r.md.join() && !r.trayOpen && !r.trayOn && !r.tray4 && !r.ban && !r.banQ.length && r.skin == 'frost' && (await raw(p)) == OLD, [r.md, r.mpts, r.trayOn, r.ban, await raw(p)]);
 ok('the limits', r.MDS.map(e => e.k + ':' + e.lim.join('/')).join() == 'bs:3000/8000/20000,bl:2/3/4,bc:3/5/7,gm:500/2500/10000,od:10/18/25,rc:3/4/6' && r.TRAY_NEED == 6, r.MDS);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('How to play: five tabs (49u) on one line, every label fits, the page still fits', c && c.isCard && c.nTab == 5 && c.tabTops == 1 && c.tabFit && c.sh <= c.ch + 1 && c.okVis && !c.bad, c && [c.nTab, c.tabTops, c.tabFit, c.sh, c.ch]);
 await p.click('[data-gp=gm-tab1]'); await p.mouse.move(5, 5); await p.waitForTimeout(450); c = await card(p); ok('the Gem Orders page still fits', c && c.sh <= c.ch + 1 && c.okVis && c.tabTops == 1, c && [c.sh, c.ch, c.okVis, c.tabTops, c.t, c.b, c.ih]);
 await p.click('[data-gp=gm-tab2]'); await p.mouse.move(5, 5); await p.waitForTimeout(450); c = await card(p); ok('the Gem Rush page still fits', c && c.sh <= c.ch + 1 && c.okVis && c.tabTops == 1, c && [c.sh, c.ch]);
 await p.click('[data-gp=gm-tab3]'); await p.waitForTimeout(450); c = await card(p); r = await H('return g');
 ok('the Medals page: six rows with the records, the steps and the points, and it fits', c && r.helpTab == 3 && c.rows == 'bs:1:4000,bl:1:2,bc:1:4,gm:1:600,od:1:14,rc:0:2' && c.tiers == '100,100,100,100,100,000' && c.rowFit && c.pts == '5' && /Medal points: 5 of 18/.test(c.txt) && c.pic && !c.mbad && c.sh <= c.ch + 1 && c.okVis && !c.bad, c && [c.rows, c.tiers, c.rowFit, c.pts, c.sh, c.ch, c.bad]);
 ok('the shut switch says Locked and how many points are needed', c.sw == '00:Locked' && /opens at 6 medal points \(you have 5\)/.test(c.txt), [c.sw]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.waitForTimeout(400); await p.click('[data-gp=gm-tray]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut switch does nothing and writes nothing', !r.trayOn && r.rec.tr == null && (await raw(p)) == OLD, [r.trayOn, r.rec.tr]);
 { const n = c.nGo; const seen = []; let inside = true, shut = false; for (let i=0;i<n+1;i++) { await p.keyboard.press('Tab'); const k = await card(p); seen.push(k.foc); if (!k.inCard) inside = false; if (!k.focGo || k.focGo == '0') shut = true; }
   ok('Tab goes round the five tabs (49u) and Got it only (the shut switches are skipped)', inside && !shut && n == 6 && seen.join() == 'gm-tab0,gm-tab1,gm-tab2,gm-tab3,gm-tab4,gm-ok,gm-tab0', [n, seen]); }
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'gems');
 // a real swap takes the best score over 8,000: silver, the sixth point, the tray
 const t0 = await tix();
 await p.keyboard.press(' '); await p.waitForTimeout(250); await setB(H, three(0), {score:7990, target:8000}); ok('a swap that lines up three', (await sw(H)) === true);
 let seen = await bans(p, H, 1500); await settle(p, H); seen = seen.concat(await bans(p, H, 600)); r = await H('return g');
 ok('SILVER MEDAL: TOP SCORER is said, with the sixth point NEW TRAY: SLATE, and neither the new best nor the level banner is dropped (four at once)', ['NEW BEST SCORE', 'SILVER MEDAL: TOP SCORER', 'NEW TRAY: SLATE', 'LEVEL 2: +20 MOVES'].every(s => seen.includes(s)), seen);
 ok('the medal is silver, six points, the tray is on and written at once, the points are the same as ever', r.md[0] == 2 && r.mpts == 6 && r.trayOpen && r.trayOn && r.tray4 && r.trayNew && r.rec.tr === 1 && JSON.parse(await raw(p)).tr === 1 && r.score >= 8050 && r.score == (await live()) && r.newMdN == 1 && r.newMd == 'Silver medal: Top Scorer', [r.md, r.mpts, r.trayOn, r.rec.tr, r.score, await live(), r.newMd]);
 ok('the record file gained only tr', Object.keys(JSON.parse(await raw(p))).sort().join() == Object.keys(JSON.parse(OLD)).concat('tr').sort().join(), await raw(p));
 await p.waitForTimeout(600); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); await p.waitForTimeout(6500);
 await setB(H, three(1)); await sw(H); const seen2 = await bans(p, H, 1200); await settle(p, H);
 ok('the next swap says no medal again', !seen2.some(s => /MEDAL|TRAY/.test(s)), seen2);
 const sv = JSON.parse(await H('return JSON.stringify(h.snap())')); ok('the snapshot has the same ten fields', Object.keys(sv).sort().join() == 'B,bc,gm,level,moves,score,spn,sw,target,v', Object.keys(sv));
 // the end screen names the medal and the tray
 await setB(H, three(2), {moves:0, anim:.05}); await p.waitForTimeout(1500); await quizOff(p, H); await p.waitForTimeout(900); r = await H('return g');
 ok('the game ends as before and the end screen has the medal line', r.st == 'over' && r.mode == 'c' && r.newMdN == 1 && r.trayNew, [r.st, r.newMdN, r.trayNew]);
 await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 ok('medals pay nothing by themselves (tickets only moved by the game itself ending)', (await tix()) >= t0, [t0, await tix()]);
 // the switch
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.click('[data-gp=gm-tab3]'); await p.waitForTimeout(450); c = await card(p);
 ok('the Medals page now shows silver, six points and the switch on', c && /^bs:2:/.test(c.rows) && c.tiers.startsWith('110') && c.pts == '6' && c.sw == '11:Slate: on' && c.sh <= c.ch + 1, c && [c.rows, c.pts, c.sw, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.click('[data-gp=gm-tray]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g');
 ok('a click switches the tray off, the card stays, only tr changes', c && c.sw == '10:Slate: off' && !r.trayOn && r.rec.tr === 0 && JSON.parse(await raw(p)).tr === 0 && r.helpTab == 3 && r.mpts == 6, [c && c.sw, r.trayOn, r.rec.tr]);
 await p.waitForTimeout(400); for (let i=0;i<6;i++) await p.keyboard.press('Tab'); c = await card(p); ok('Tab reaches the open switch', c.foc == 'gm-tray' && c.nGo == 7, [c.foc, c.nGo]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('Enter on it switches the tray on again and the ring stays on it', c && c.sw == '11:Slate: on' && c.foc == 'gm-tray' && r.trayOn && r.rec.tr === 1, [c && c.sw, c && c.foc, r.trayOn]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // a new game clears the lines; save and reload
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts a new Gem Match as before, the medal line is gone', r.mode == 'c' && r.st == 'play' && r.moves >= 30 && r.level == 1 && r.target == 2500 && r.score == 0 && r.newMdN == 0 && !r.trayNew && r.trayOn, [r.st, r.moves, r.newMdN]);
 await setB(H, three(3)); await sw(H); await settle(p, H); r = await H('return g'); const sc1 = r.score; await p.waitForTimeout(1200);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload the saved game waits, the medals and the tray are still there and nothing is announced again', r.st == 'ready' && r.skip && r.score == sc1 && r.md[0] == 2 && r.mpts == 6 && r.trayOn && r.tray4 && r.rec.tr === 1 && !r.ban && !r.banQ.length && !r.bad2, [r.st, r.skip, r.score, sc1, r.md, r.trayOn, r.ban]);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space continues it', r.st == 'play' && r.score == sc1 && !r.skip, [r.st, r.score]);
 // end it, then a rush: the Rush Chainer medal
 await setB(H, three(2), {moves:0, anim:.05}); await p.waitForTimeout(1500); await quizOff(p, H); await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove()));
 ok('a rush starts', (await H('return h.rush()')) === true); await H('h.set({rec:{rc:3}}); return 1'); await p.keyboard.press('q'); await p.waitForTimeout(450); await p.keyboard.press('q'); await p.waitForTimeout(300); r = await H('return g');
 ok('a rush that ends with a longer chain on record says BRONZE MEDAL: RUSH CHAINER and counts a seventh point', r.st == 'over' && r.mode == 'r' && r.md[5] == 1 && r.mpts == 7 && r.newMd == 'Bronze medal: Rush Chainer' && [r.ban].concat(r.banQ).includes('BRONZE MEDAL: RUSH CHAINER'), [r.st, r.md, r.newMd, r.ban, r.banQ]);
 await p.waitForTimeout(800); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.leave(); return 1'); await p.waitForTimeout(500);
 // an order: the old order medal counts as a point and is not said twice
 await H('h.set({rec:{od:[3,3,3,2,1,1,1,1,1,1]}, quiet:1}); return 1'); ok('order 1 starts', (await H('return h.order(0)')) === true);
 r = await H('return g'); ok('17 stars are bronze', r.md[4] == 1 && r.mpts == 7, [r.md, r.mpts]);
 await H('h.set({rec:{od:[2,3,3,2,1,1,1,1,1,1]}, quiet:1}); return 1'); await setB(H, three(0), {og:{0:12}}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('a three-star finish makes 17 stars; one more order to silver', r.st == 'over' && r.oRes && r.oRes.won && r.oTot == 17, [r.st, r.oRes, r.oTot]);
 await H('h.leave(); return 1'); await p.waitForTimeout(500); await H('h.set({rec:{od:[3,3,3,2,2,1,1,1,1,1]}}); return 1'); r = await H('return g'); ok('18 stars are a silver Order Filler, eight points', r.md[4] == 2 && r.mpts == 8, [r.md, r.mpts]);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone, a record file that cannot be read
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-gems-rec', '[1,2'));
 await open(q, M.app); r = await HM('return g'); ok('phone: a record file that cannot be read gives no medals and is left as it is', r.recBad && r.mpts == 0 && !r.trayOn && (await raw(q)) == '[1,2', [r.recBad, r.mpts, await raw(q)]);
 B = await box(q); await q.touchscreen.tap(...at(B, 240, 388)); await q.waitForTimeout(500); await q.tap('[data-gp=gm-tab3]'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page says so, fits the screen, four tabs on one line', c && c.mbad && c.pts == '0' && c.sw == '00:Locked' && c.l >= -1 && c.r <= c.iw + 1 && c.t >= -1 && c.b <= c.ih + 1 && c.nTab == 5 && c.tabTops == 1 && c.tabFit && c.rowFit && c.sh <= c.ch + 1, c && [c.mbad, c.pts, c.l, c.r, c.t, c.b, c.ih, c.tabFit, c.rowFit, c.sh, c.ch]);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await q.tap('[data-gp=gm-ok]'); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(300); await setB(HM, three(0)); await HM('return h.swap([2,6],[2,7])'); await settle(q, HM); r = await HM('return g');
 ok('phone: the game plays, no medal is said and the unreadable file is still untouched', r.st == 'play' && r.score > 0 && !/MEDAL/.test([r.ban].concat(r.banQ).join()) && (await raw(q)) == '[1,2', [r.st, r.score, r.ban, await raw(q)]);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
