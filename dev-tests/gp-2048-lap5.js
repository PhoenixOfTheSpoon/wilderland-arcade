// Games Polish, lap 5: 2048 (46j). Medals worked out from the records that already exist (five places, a Medals page, a medal line on the
// end cards, a note on your own board), the Moonlit bed for 5 medal points, Z takes a move back with the Undo upgrade.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{'2048':{undo:1}}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2]; const clip = {x:300,y:40,width:770,height:760};
 const W = ms => p.waitForTimeout(ms);
 const txt = sel => p.evaluate(s => { const x = document.querySelector(s); return x ? x.textContent : null; }, sel);
 const T = async () => JSON.stringify((await G('return g.tiles')).map(t => [t[0],t[1],t[2]]).sort());
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.P.tickets, a.P.earned, (a.P.high||{})["2048"]]); })()');
 const reopen = async (pg) => { await pg.evaluate(app+`.open('2048')`); await pg.waitForTimeout(1500); for (let i=0;i<4;i++){ const has = await pg.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await pg.waitForTimeout(300); } await pg.waitForTimeout(900); };
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); });
 const cardOf = pg => pg.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, h = k.firstChild; return {sh:k.scrollHeight, ch:k.clientHeight, hw:h.scrollWidth, hc:h.clientWidth, hh:h.offsetHeight, txt:c.textContent, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.on).join(''), ring:[...c.querySelectorAll('[data-ring="1"]')].map(x => x.dataset.gp || 'tab' + x.dataset.tab).join(','), emoji:/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(c.textContent), rows:[...c.querySelectorAll('[data-md]')].map(x => [x.dataset.md, +x.dataset.m, +x.dataset.v, x.dataset.lim, x.querySelectorAll('svg circle, svg path').length]), th:(q => q && {can:q.dataset.can, on:q.dataset.on, t:q.textContent, live:q.dataset.live || ''})(c.querySelector('[data-gp="md-theme"]')), pts:(q => q && +q.dataset.n)(c.querySelector('[data-gp="md-pts"]'))}; });
 const card = () => cardOf(p);
 await seenWN(p);
 const OLD = {'4x2':{t:128, g:0, sp:41, sn:2, db:40, dt:40, dd:'2026-12-20', dn:3, dc:2}, '5x3':{t:81}, _d:{l:'2026-12-20', n:1, b:2}};
 await p.evaluate(o => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); }, OLD);
 await p.evaluate(app+`.open('2048')`); await W(1500);
 let r = await G('return {rec:g.rec, m:g.medals, pts:g.pts, th:g.theme, lims:g.lims}');
 ok('an old record file loads unchanged and gives its medals at once: bronze sprint (41), bronze streak (longest 2)', JSON.stringify(r.rec) == JSON.stringify(OLD) && r.m.join() == '0,1,0,0,1' && r.pts == 2 && !r.th && (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == JSON.stringify(OLD), r);
 ok('the limits of the 4 x 4, 2s board', JSON.stringify(r.lims) == JSON.stringify([[256,512,1024],[40,48,54],[150,350,780],[100,200,350],[2,4,7]]), r.lims);
 r = await p.evaluate(() => { const u = [...document.querySelectorAll('button')].find(x => /^Undo /.test(x.textContent)), row = u.parentElement; return {t:u.textContent, fit:row.scrollWidth <= row.clientWidth + 1, vis:getComputedStyle(u).display != 'none', bg:getComputedStyle(document.querySelector('[data-gp=area]')).backgroundColor, moon:getComputedStyle(document.querySelector('[data-gp="md-moon"]')).display}; });
 ok('with the Undo upgrade the button says Undo 1 (Z) and its row still fits; the bed is the usual one', r.t == 'Undo 1 (Z)' && r.fit && r.vis && r.bg == 'rgb(183, 154, 110)' && r.moon == 'none', r);
 // the Medals page, by keyboard
 await p.keyboard.press('h'); await W(200); r = await card();
 ok('the Rules page still fits with four tabs and the Z line', r && r.tabs == '10000' && r.sh <= r.ch + 1 && r.hw <= r.hc + 1 && r.hh <= 26 && /Z takes a move back/.test(r.txt), r);
 const tabTo = async (want, key) => { const seen = []; for (let i = 0; i < 9; i++) { await p.keyboard.press(key || 'Tab'); await W(60); const c = await card(); seen.push(c.ring); if (c.ring == want) break; } return seen; };
 r = await tabTo('tab3'); ok('Tab reaches the Medals tab after the other three', r.join() == 'sp-start,tab0,tab1,tab2,tab3', r);
 await p.keyboard.press('Enter'); await W(250); r = await card();
 ok('Enter turns to the Medals page: it fits, five drawn medals, no emoji', r && r.tabs == '00010' && r.ring == 'tab3' && r.sh <= r.ch + 1 && r.hw <= r.hc + 1 && !r.emoji && r.rows.length == 5 && r.rows.every(x => x[4] >= 3) && /^Medals/.test(r.txt), r);
 ok('the rows show the medals and the limits of this board', r.rows.map(x => x[0] + x[1]).join() == 'tile0,sp1,day0,dash0,streak1' && r.rows[1][2] == 41 && r.rows[1][3] == '40,48,54' && r.rows[4][2] == 2 && /Seed Sprint: Bronze medal/.test(r.txt) && /Tall Pines: no medal yet/.test(r.txt) && r.pts == 2, r);
 ok('the Moonlit bed is locked below 5 medal points', r.th && r.th.can == '0' && /5 medal points/.test(r.th.t) && !r.th.live, r.th);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 await p.click('[data-gp="md-theme"]'); await W(150); ok('a locked look does nothing', (await G('return g.th')) === 0 && !(await G('return g.theme')));
 await p.keyboard.press('Escape'); await W(150); ok('Escape closes the card', (await card()) === null);
 // Z takes a move back
 await G('g.set([[0,0,2],[1,0,4],[3,3,8]])'); await W(80); const before = await T(); await p.keyboard.press('ArrowRight'); await W(200); const mid = await T();
 await p.keyboard.press('z'); await W(200); r = {after:await T(), t:await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /^Undo /.test(x.textContent)).textContent)};
 ok('Z takes the move back and uses the undo', mid != before && r.after == before && r.t == 'Undo 0 (Z)', {before, mid, r});
 await p.keyboard.press('ArrowRight'); await W(200); const mid2 = await T(); await p.keyboard.press('z'); await W(150); ok('Z does nothing with no undo left', (await T()) == mid2);
 // a medal on your own board
 await G('g.set([[0,0,128],[0,1,128],[3,3,2]])'); await W(950); await p.keyboard.press('ArrowLeft'); await W(250);
 r = {g:await G('return {m:g.medals, pts:g.pts, t:g.rec["4x2"].t}'), note:await txt('[data-gp=note]'), md:await p.evaluate(() => document.querySelector('[data-gp=area]').dataset.medal)};
 ok('a 256 tile on 4 x 4: BRONZE MEDAL: TALL PINES', r.g.m.join() == '1,1,0,0,1' && r.g.pts == 3 && r.g.t == 256 && r.note == 'BRONZE MEDAL: TALL PINES' && r.md == 'tile1', r);
 await p.keyboard.press('ArrowDown'); await W(250);
 const classic = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]])}'); const sh0 = await shell();
 // a sprint that ends with a silver medal
 await p.keyboard.press('h'); await W(200); await p.click('[data-gp="sp-start"]'); await W(300);
 ok('the sprint starts', await G('return g.sprint && !g.dash && !g.daily'));
 await G('g.set([[0,0,256],[0,1,256],[3,3,2]]); g.setLeft(1)'); await W(80); await p.keyboard.press('ArrowLeft'); await W(350);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp="sp-done"]'), m = c && c.querySelector('[data-gp="md-row"]'); return c && m ? {t:c.textContent, m:m.dataset.m, fresh:m.dataset.fresh, mt:m.textContent, svg:m.querySelectorAll('svg circle').length, top:c.getBoundingClientRect().top - document.querySelector('[data-gp=area]').getBoundingClientRect().top} : null; });
 ok('a sprint of 51 gives the silver medal on its end card, with a drawn medal', r && r.m == '2' && r.fresh == '1' && /New: the Silver medal!/.test(r.mt) && r.svg >= 2 && r.top > 200 && (await G('return g.medals.join()')) == '1,2,0,0,1' && (await G('return g.rec["4x2"].sp')) == 51, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await W(750); await p.click('[data-gp="sp-again"]'); await W(250); await G('g.set([[0,0,2],[0,1,2],[3,3,4]]); g.setLeft(1)'); await W(80); await p.keyboard.press('ArrowLeft'); await W(350);
 r = await p.evaluate(() => { const m = document.querySelector('[data-gp="sp-done"] [data-gp="md-row"]'); return m && {m:m.dataset.m, fresh:m.dataset.fresh, mt:m.textContent}; });
 ok('a small sprint after it keeps the medal and names the next one', r && r.m == '2' && r.fresh == '0' && r.mt == 'Silver medal. Gold at 54 on this board.' && (await G('return g.rec["4x2"].sp')) == 51, r);
 await W(750); await p.click('[data-gp="sp-back"]'); await W(250);
 // a dash that brings the points to 6: the Moonlit bed opens
 await G('g.startDash()'); await W(250); await G('g.set([[0,0,1024],[0,1,1024],[3,3,2]])'); await W(80); await p.keyboard.press('ArrowLeft'); await W(200); await G('g.setT(0.05)'); await W(500);
 r = await p.evaluate(() => { const m = document.querySelector('[data-gp="ds-done"] [data-gp="md-row"]'); return m && {m:m.dataset.m, fresh:m.dataset.fresh, mt:m.textContent, fit:m.scrollWidth <= m.parentElement.clientWidth}; });
 ok('a dash of 204 gives the silver medal and says the Moonlit bed is open', r && r.m == '2' && r.fresh == '1' && /New: the Silver medal!/.test(r.mt) && /Moonlit bed is open/.test(r.mt) && r.fit && (await G('return g.pts')) == 6, r);
 await W(750); await p.click('[data-gp="ds-back"]'); await W(250);
 r = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]]), sprint:g.sprint}');
 ok('your own board is back as it was, and the side games paid nothing', !r.sprint && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()) && (await shell()) == sh0, r);
 // the Moonlit bed
 await G('g.help(3)'); await W(200); r = await card();
 ok('the Medals page now has 6 points and the look can be turned on', r.pts == 6 && r.th.can == '1' && r.th.on == '0' && r.th.t == 'Moonlit bed: off' && r.th.live == '1' && r.sh <= r.ch + 1, r);
 await p.click('[data-gp="md-theme"]'); await W(250); r = await card();
 const look = () => p.evaluate(() => ({bg:getComputedStyle(document.querySelector('[data-gp=area]')).backgroundColor, moon:getComputedStyle(document.querySelector('[data-gp="md-moon"]')).display, n:document.querySelectorAll('[data-gp="md-moon"] svg path').length, cfg:JSON.parse(localStorage.getItem('wl-2048-cfg'))}));
 let lk = await look();
 ok('one press turns the Moonlit bed on: a slate bed, a drawn moon, kept in the settings; the page stays open', r && r.tabs == '00010' && r.th.on == '1' && r.th.t == 'Moonlit bed: on' && lk.bg == 'rgb(140, 147, 166)' && lk.moon != 'none' && lk.n >= 2 && lk.cfg.th === 1 && lk.cfg.size == 4 && lk.cfg.mode == 'fast', {r, lk});
 await p.keyboard.press('Escape'); await W(200); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 await G('g.startDaily()'); await W(300); lk = await look(); ok('a daily garden keeps its own bed and has no moon', (await G('return g.daily')) && lk.bg == 'rgb(199, 165, 108)' && lk.moon == 'none', lk);
 await p.click('[data-gp="sp-end"]'); await W(300); lk = await look(); ok('back on your own board the Moonlit bed is there again', !(await G('return g.sprint')) && lk.bg == 'rgb(140, 147, 166)' && lk.moon != 'none', lk);
 // reload
 const recNow = await p.evaluate(() => localStorage.getItem('wl-2048-rec'));
 ok('the record file only gained: nothing new is stored for medals', (() => { const o = JSON.parse(recNow); return o['4x2'].t == 256 && o['4x2'].sp == 51 && o['4x2'].tb == 204 && o['4x2'].db == 40 && o['4x2'].sn == 4 && o['5x3'].t == 81 && o._d.b == 2 && !/med|pts/.test(recNow); })(), recNow);
 await p.evaluate(app+'.closeAll()'); await W(3000); await p.reload(); await W(5000); await seenWN(p); await reopen(p);
 r = await G('return {score:g.score, t:g.tiles.map(t => [t[0],t[1],t[2]]), m:g.medals.join(), th:g.theme}'); lk = await look();
 ok('after a reload: the same medals, the Moonlit bed, the records and your own board', r.m == '1,2,0,2,1' && r.th && lk.bg == 'rgb(140, 147, 166)' && lk.moon != 'none' && (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == recNow && Math.floor(r.score) == Math.floor(classic.score) && JSON.stringify(r.t.slice().sort()) == JSON.stringify(classic.t.slice().sort()), {r, lk});
 // other boards: the limits are the same merges with other numbers
 await p.evaluate(app+'.closeAll()'); await W(2500);
 await p.evaluate(app+`.open('2048')`); await W(1500); for (let i=0;i<4;i++){ const has = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (has) break; await W(300); } await W(900);
 const seg = async t => { for (let i = 0; i < 2; i++) { await p.evaluate(t => { const x = [...document.querySelectorAll('button')].find(q => q.textContent == t); x && x.click(); }, t); await W(200); } };
 await seg('6'); await seg('5s'); await W(300); r = await G('return {size:g.size, base:g.base, lims:g.lims}');
 if (r.size == 6 && r.base == 5) { const inc = r.lims.every(l => l[0] > 0 && l[0] <= l[1] && l[1] <= l[2]);
   ok('6 x 6, 5s: limits rise, the tile limits are powers of 5, no score limit is over 2,000,000', inc && r.lims[0].join() == [Math.pow(5,10),Math.pow(5,11),Math.pow(5,12)].join() && r.lims.slice(1,4).every(l => l[2] <= 2e6) && r.lims[1][0] > 40 * 20, r);
   await G('g.help(3)'); await W(200); const c = await card(); ok('the Medals page fits on the 6 x 6, 5s board (long numbers)', c && c.sh <= c.ch + 1 && c.rows.length == 5, c); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip}); await p.keyboard.press('Escape'); }
 else console.log('NOTE the saved board came back, 6 x 6 5s limits not run', r);
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await W(2500); await p.evaluate(() => localStorage.setItem('wl-2048-rec', '{{oops'));
 await p.evaluate(app+`.open('2048')`); await W(1500); r = await G('return {m:g.medals.join(), pts:g.pts, th:g.theme}'); await G('g.help(3)'); await W(200); const cb = await card();
 ok('a record file that cannot be read: no stored medals (at most the tile of the board in front of you), no look, the page opens, the file is left alone', /^[01],0,0,0,0$/.test(r.m) && r.pts <= 1 && !r.th && cb && cb.rows.length == 5 && cb.th.can == '0' && (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == '{{oops', {r, cb});
 await p.keyboard.press('Escape'); await G('g.set([[0,0,2],[0,1,2]])'); await p.keyboard.press('ArrowLeft'); await W(250);
 ok('and playing on does not write over it', (await p.evaluate(() => localStorage.getItem('wl-2048-rec'))) == '{{oops');
 ok('no page errors', errs.filter(e => !/Failed to load resource/.test(e)).length == 0, errs.slice(0, 5));
 // phone
 const ph = await b.newContext({...require('playwright').devices['iPhone 12']}); const q = await ph.newPage(); const perr = []; q.on('pageerror', e => perr.push(e.message));
 await ph.route(/gstatic\.com|googleapis\.com/, x => x.abort());
 await q.addInitScript(o => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{'2048':{undo:1}}})); localStorage.setItem('wl-2048-rec', JSON.stringify(o)); localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast', th:1})); } localStorage.setItem('wl-wn', '2099-01-01a'); localStorage.setItem('wl-road-welcomed', '1'); }, {'4x2':{t:1024, sp:55, db:800, tb:360}, _d:{l:'2026-12-20', n:1, b:7}});
 await q.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await q.waitForTimeout(5000); await seenWN(q); await q.evaluate(app+`.open('2048')`); await q.waitForTimeout(1800);
 r = await q.evaluate(() => { const g = window.Arcade._dbg.g2048(); const u = [...document.querySelectorAll('button')].find(x => /^Undo /.test(x.textContent)); return {m:g.medals.join(), pts:g.pts, th:g.theme, u:u && u.textContent, bg:getComputedStyle(document.querySelector('[data-gp=area]')).backgroundColor}; });
 ok('phone: all gold is 15 points, the Moonlit bed is on from the settings, the Undo button has no (Z)', r.m == '3,3,3,3,3' && r.pts == 15 && r.th && r.u == 'Undo 1' && r.bg == 'rgb(140, 147, 166)', r);
 await q.evaluate(() => window.Arcade._dbg.g2048().help(3)); await q.waitForTimeout(300); const pc = await cardOf(q);
 ok('phone: the Medals page fits and its look button is live', pc && pc.sh <= pc.ch + 1 && pc.hw <= pc.hc + 1 && pc.rows.every(x => x[1] == 3) && pc.th.can == '1' && pc.th.on == '1', pc);
 if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
 await q.tap('[data-gp="md-theme"]'); await q.waitForTimeout(300); r = await q.evaluate(() => ({th:window.Arcade._dbg.g2048().th, bg:getComputedStyle(document.querySelector('[data-gp=area]')).backgroundColor}));
 ok('phone: a tap turns the look off again', r.th === 0 && r.bg == 'rgb(183, 154, 110)', r);
 ok('phone: no page errors', perr.length == 0, perr.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
