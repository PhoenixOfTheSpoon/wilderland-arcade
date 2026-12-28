// Games Polish, lap 4: Gem Match (45j). The order medal (bronze / silver / gold, read from the order stars players already have, no new save field),
// the Crown gem look (a gold order medal or three rush stars), a banner when a rush reaches a star, Tab stays inside the card, H closes it.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.gems, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('gems')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=gm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = r => [r.x + r.w/2, r.y + r.h/2];
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=gm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=gm-ok]').getBoundingClientRect(), ae = document.activeElement, lk = [...c.querySelectorAll('[data-sk]')], om = c.querySelector('[data-gp=gm-omed]'), ot = c.querySelector('[data-gp=gm-otot]');
   return {isCard:k.tagName == 'DIV' && k.style.borderRadius == '16px', txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, b:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent),
     inCard:!!ae && c.contains(ae), foc:ae && ae.dataset ? (ae.dataset.gp || ae.dataset.sk || (ae.dataset.ord != null ? 'ord' + ae.dataset.ord : '')) : '', focGo:ae && ae.dataset ? (ae.dataset.go || (ae.dataset.gp == 'gm-ok' ? 'ok' : '')) : '', ring:ae ? getComputedStyle(ae).outlineStyle + ' ' + getComputedStyle(ae).outlineWidth : '',
     looks:lk.map(e => e.dataset.sk + e.dataset.open).join(), lookTops:[...new Set(lk.map(e => Math.round(e.getBoundingClientRect().top)))].length, lookFit:lk.every(e => e.scrollWidth <= e.clientWidth + 1 && e.lastChild.scrollWidth <= e.clientWidth + 1), lookTxt:lk.map(e => e.lastChild.textContent).join('|'),
     nGo:[...c.querySelectorAll('button')].filter(e => e.dataset.go == '1' || e.dataset.gp == 'gm-ok').length, nBtn:c.querySelectorAll('button').length,
     medal:om ? om.dataset.medal : null, tiers:om ? [...om.querySelectorAll('[data-tier]')].map(e => e.dataset.got).join('') : null, totFit:ot ? ot.scrollWidth <= ot.clientWidth + 1 : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=gm-card]'));
 const settle = async (q, HH) => { for (let i=0;i<50;i++) { await q.waitForTimeout(120); const r = await HH('return [g.anim, g.st]'); if (r[0] <= 0 || r[1] != 'play') break; } await q.waitForTimeout(80); };
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['gems'] || null)`);
 const three = kind => { const m = [...Array(8)].map((_, y) => [...Array(8)].map((_, x) => (x + 2*y) % 5)); m[7][1] = 4; return m.map(r => r.map(k => (k + kind + 1) % 5)); };
 const setB = (HH, m, extra) => HH('h.set(' + JSON.stringify(Object.assign({k:m}, extra || {})) + '); return 1');
 const sw = HH => HH('return h.swap([2,6],[2,7])');
 const raw = q => q.evaluate(() => localStorage.getItem('wl-gems-rec'));
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('gems'"), src.indexOf("A.register('maze'") - 300);
 ok('no emoji or symbol characters in the Gem Match code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // a record file from before this build: 14 order stars, a rush best of 1,200
 const OLD = JSON.stringify({bs:4000, sk:'frost', od:[3,2,2,1,1,1,1,1,1,1], og:14, ow:11, rb:1200, rc:2, rg:3, rf:3});
 await p.evaluate(s => localStorage.setItem('wl-gems-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('old records load unchanged: bronze from 14 old stars, no Crown yet, the Frosted look still on', r.st == 'ready' && r.oMed == 1 && r.oTot == 14 && !r.crown && r.skin == 'frost' && r.OMED.join() == '10,18,25', [r.oMed, r.oTot, r.crown, r.skin]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p);
 ok('H opens How to play; the card is still the first child and the page fits', c && c.isCard && c.sh <= c.ch + 1 && c.okVis && !c.bad, c && [c.isCard, c.sh, c.ch, c.bad]);
 ok('six gem looks on one line, every label fits, the shut Crown says how to earn it', c.looks == 'plain1,frost1,carved0,gold0,facet1,crown0' && c.lookTops == 1 && c.lookFit && /Gold or 3 stars$/.test(c.lookTxt), [c.looks, c.lookTops, c.lookFit, c.lookTxt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 ok('looking at the card writes nothing', (await raw(p)) == OLD, await raw(p));
 // Tab goes round inside the card
 const n = c.nGo; let seen = [], inside = true, shut = false;
 for (let i=0;i<n+1;i++) { await p.keyboard.press('Tab'); const k = await card(p); seen.push(k.foc); if (!k.inCard) inside = false; if (!k.focGo || k.focGo == '0') shut = true; if (i == 0) ok('a ring shows where Tab is', /solid 3px/.test(k.ring), k.ring); }
 ok('Tab walks the open buttons only and comes round to the first (shut looks are skipped)', inside && !shut && n == 8 && c.nBtn == 11 && seen[0] == 'gm-tab0' && seen[n] == 'gm-tab0' && new Set(seen.slice(0, n)).size == n && seen[n-1] == 'gm-ok' && !seen.includes('carved') && !seen.includes('crown'), [n, c.nBtn, seen]);
 await p.keyboard.press('Shift+Tab'); c = await card(p); ok('Shift+Tab goes back round to Got it', c.foc == 'gm-ok' && c.inCard, c.foc);
 await p.keyboard.press('Shift+Tab'); c = await card(p); ok('Shift+Tab again: the last open look', c.foc == 'facet', c.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); c = await card(p); r = await H('return g');
 ok('Enter on a look reached with Tab picks it, the card stays and the ring stays on it', c && r.skin == 'facet' && r.rec.sk == 'facet' && c.foc == 'facet' && r.helpTab == 0, [r.skin, c && c.foc]);
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes the card', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('H'); await p.waitForTimeout(200); ok('capital H closes it too', !(await hasCard(p)));
 await p.keyboard.press('h'); await p.waitForTimeout(60); await p.keyboard.press('h'); await p.waitForTimeout(100); ok('H cannot close the card in its first 0.35 s', await hasCard(p)); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'gems');
 // the Gem Orders page: the medal row
 await p.keyboard.press('o'); await p.waitForTimeout(450); c = await card(p);
 ok('the Gem Orders page shows the medal places (bronze earned) and still fits', c && c.medal == '1' && c.tiers == '100' && c.totFit && c.sh <= c.ch + 1 && c.okVis && /Your stars: 14 of 30/.test(c.txt) && /25 stars a gold medal and the Crown look/.test(c.txt) && !c.bad, c && [c.medal, c.tiers, c.totFit, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); c = await card(p); ok('Tab on the orders page reaches the first order', c.foc == 'ord0' && c.inCard, c.foc);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 await p.keyboard.press('g'); await p.waitForTimeout(450); c = await card(p); ok('the Gem Rush page names the Crown and still fits', c && /Three stars earn the Crown gem look/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // silver, then gold by a three-star finish
 await H('h.set({rec:{od:[2,3,3,3,3,3,3,2,1,1]}}); return 1'); r = await H('return g'); ok('24 stars are silver', r.oMed == 2 && r.oTot == 24 && !r.crown, [r.oMed, r.oTot]);
 const t0 = await tix(), l0 = await live();
 ok('order 1 starts', (await H('return h.order(0)')) === true && (await H('return g.mode')) == 'o');
 await setB(H, three(0), {og:{0:12}}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('a three-star finish lifts the order to 3 stars: 25 stars, the gold medal, the Crown look is earned and put on', r.st == 'over' && r.oRes && r.oRes.won && r.oRes.stars == 3 && r.oRes.med == 3 && r.oRes.medUp && r.oRes.tot == 25 && r.rec.od[0] == 3 && r.crown && r.skin == 'crown' && r.rec.sk == 'crown' && r.newSk == 'Crown', [r.st, r.oRes, r.skin, r.newSk]);
 ok('a medal pays nothing, reaches no arcade score and is never a saved game', (await tix()) == t0 && (await live()) == l0 && (await H('return h.snap()')) === null && r.rec.bs == 4000);
 ok('the record file gained no new field', Object.keys(JSON.parse(await raw(p))).sort().join() == Object.keys(JSON.parse(OLD)).sort().join(), Object.keys(JSON.parse(await raw(p))));
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 // a worse finish never lowers anything
 await H('h.leave(); return 1'); await p.waitForTimeout(500); await H('h.order(0); return 1'); await setB(H, three(1), {og:{0:12}, moves:2}); await sw(H); await settle(p, H); await p.waitForTimeout(200); r = await H('return g');
 ok('a one-star finish of the same order lowers nothing: still 3 stars, still gold, no new medal line', r.st == 'over' && r.oRes.won && r.oRes.stars == 1 && r.oRes.med == 3 && !r.oRes.medUp && r.rec.od[0] == 3 && r.oTot == 25 && r.skin == 'crown', [r.oRes, r.rec.od]);
 await p.waitForTimeout(900); await H('h.leave(); return 1'); await p.waitForTimeout(500); r = await H('return g'); B = await box(p);
 ok('back on the Gem Match start screen', r.mode == 'c' && r.st == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(450); c = await card(p); ok('the card: the Crown is open and picked, six looks still on one line', c && /crown1$/.test(c.looks) && c.lookTops == 1 && c.lookFit && /Crown$/.test(c.lookTxt) && c.sh <= c.ch + 1, c && [c.looks, c.lookTxt]);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // a rush: a banner at each star
 ok('a rush starts and the line over the clock bar names the first star', (await H('return h.rush()')) === true && /^Next star at 1,500, best /.test(await H('return g.rLine')), await H('return g.rLine')); await setB(H, three(0), {score:1460}); await sw(H); await p.waitForTimeout(350); r = await H('return g');
 ok('a rush that reaches 1,500 says ONE STAR and the line names the next one', r.rSt == 1 && /^Next star at 3,000/.test(r.rLine) && (r.ban == 'ONE STAR!' || r.banQ.includes('ONE STAR!')), [r.rSt, r.ban, r.banQ, r.score]); await settle(p, H);
 await setB(H, three(1), {score:1700}); await sw(H); await settle(p, H); r = await H('return g'); ok('no second banner for the same star', r.rSt == 1 && !r.banQ.includes('ONE STAR!') && r.score < 3000, [r.rSt, r.banQ]);
 await p.waitForTimeout(1900); await setB(H, three(2), {score:4990}); await sw(H); await p.waitForTimeout(350); r = await H('return g');
 ok('5,000 says THREE STARS (one banner for the jump)', r.rSt == 3 && /^Three stars!/.test(r.rLine) && (r.ban == 'THREE STARS!' || r.banQ.includes('THREE STARS!')) && !r.banQ.includes('TWO STARS!'), [r.rSt, r.ban, r.banQ]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 ok('the rush still pays no tickets (the arcade score line here was set by the test hook, not by the rush)', (await tix()) == t0);
 await settle(p, H); await H('h.set({rT:.05}); return 1'); await p.waitForTimeout(900); r = await H('return g'); ok('the rush ends with three stars', r.st == 'over' && r.rRes && r.rRes.stars == 3 && r.rec.rb == r.rRes.score, [r.st, r.rRes]);
 await p.waitForTimeout(800); await H('h.leave(); return 1'); await p.waitForTimeout(500);
 // Gem Match plays as before, in the Crown look; save and reload
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts Gem Match as before', r.mode == 'c' && r.st == 'play' && r.moves >= 30 && r.level == 1 && r.target == 2500 && r.score == 0, [r.mode, r.st, r.moves]);
 await p.keyboard.press('h'); await p.keyboard.press('Tab'); await p.waitForTimeout(120); ok('H does nothing during a game', !(await hasCard(p)) && (await H('return g.st')) == 'play');
 { const m = three(0), sp = m.map(r => r.map(() => 0)); sp[1][1] = 1; sp[2][4] = 2; sp[4][5] = 3; await H('h.set(' + JSON.stringify({k:m, sp}) + '); return 1'); await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)}); await setB(H, three(0)); }
 await sw(H); await settle(p, H); r = await H('return g'); ok('a swap scores to the arcade with the old rule (20 a gem)', r.score >= 60 && r.score % 20 == 0 && (await live()) == r.score && r.rSt == 3 && !r.banQ.some(s => /STAR/.test(s)), [r.score, await live()]);
 const sn = await H('return h.snap()'); ok('the snapshot has the old fields only', sn && sn.v == 1 && Object.keys(sn).sort().join() == 'B,bc,gm,level,moves,score,spn,sw,target,v', sn && Object.keys(sn));
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); const sv = await saved(p, app); ok('closing saves the game', sv && JSON.parse(sv).score == r.score, sv && sv.slice(0, 80));
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload the saved game waits, the medal, the stars and the Crown are still there', r.st == 'ready' && r.skip && r.score == JSON.parse(sv).score && r.oMed == 3 && r.oTot == 25 && r.skin == 'crown' && !r.bad2 && r.rec.bs >= 4000, [r.st, r.skip, r.score, r.oMed, r.skin]);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone with an OLD snapshot and old records: the Crown by three rush stars
 const old = {v:1, B:three(0).map(r => r.map(k => ({k, sp:0, dy:0}))), score:700, moves:12, level:1, target:2500}, OLD2 = JSON.stringify({bs:4000, sk:'frost', od:[2,1]});
 const M = await L.start({ctx:{...devices['iPhone 12']}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{gems:old}}}); const q = M.p, HM = mk(q);
 await q.evaluate(s => localStorage.setItem('wl-gems-rec', s), OLD2);
 await open(q, M.app); await resume(q); await q.waitForTimeout(800); B = await box(q); r = await HM('return g');
 ok('phone: a snapshot and records from before this build load unchanged, no medal from 3 stars', r.st == 'ready' && r.skip && r.score == 700 && r.moves == 12 && r.skin == 'frost' && !r.bad2 && r.oMed == 0 && !r.crown && (await raw(q)) == OLD2, [r.st, r.skip, r.score, r.oMed, await raw(q)]);
 await q.touchscreen.tap(...at(B, ...mid(r.HB))); await q.waitForTimeout(500); c = await card(q);
 ok('phone: How to play fits inside the screen with six looks on one line', c && c.l >= -1 && c.r <= c.iw + 1 && c.t >= -1 && c.b <= c.ih + 1 && c.lookTops == 1 && c.looks.split(',').length == 6, c && [c.l, c.r, c.t, c.b, c.ih, c.looks]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=gm-tab1]'); await q.waitForTimeout(450); c = await card(q); ok('phone: the orders page shows three empty medal places and fits', c && c.medal == '0' && c.tiers == '000' && c.totFit && c.sh <= c.ch + 1, c && [c.medal, c.tiers, c.totFit, c.sh, c.ch]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-gp=gm-ok]'); await q.waitForTimeout(300);
 await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(250); await setB(HM, three(0), {moves:0, anim:.05}); await q.waitForTimeout(1500); r = await HM('return g');
 if (r.st == 'quiz') { await q.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const x = bs.find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await q.waitForTimeout(800); r = await HM('return g'); }
 ok('phone: the game ends as before', r.st == 'over' && r.mode == 'c' && r.ro, [r.st, r.ro]); await q.waitForTimeout(900); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove()));
 ok('phone: a rush starts', (await HM('return h.rush()')) === true); await setB(HM, three(3), {score:5200}); await HM('return h.swap([2,6],[2,7])'); await settle(q, HM); await HM('h.set({rT:.05}); return 1'); await q.waitForTimeout(900); r = await HM('return g');
 ok('phone: three rush stars earn the Crown look and put it on', r.st == 'over' && r.rRes && r.rRes.stars == 3 && r.crown && r.skin == 'crown' && r.rec.sk == 'crown' && r.newSk == 'Crown' && r.oMed == 0, [r.st, r.rRes, r.skin, r.newSk]);
 await q.waitForTimeout(900); if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 ok('phone: the old order stars and best score were not touched', JSON.stringify(await HM('return g.rec.od')) == '[2,1]' && (await HM('return g.rec.bs')) >= 4000);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
