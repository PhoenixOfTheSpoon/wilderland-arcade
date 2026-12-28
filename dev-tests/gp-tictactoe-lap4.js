// Games Polish, lap 4: Tic-Tac-Toe (46c). Bronze, silver and gold medals in the three games (read from records that already exist),
// the medal card beside the board, the Medals page of the card, the banner and the end card lines, the Acorns marks for 5 medal points,
// the turn count near the end of a Three Stones round, a reload, an unreadable record file, a phone.
const L = require('./lib.js');
(async()=>{ const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, upg:{tictactoe:{misere:1, big4:1, big5:1}}};
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:SAVE});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = (s, q) => (q || p).evaluate('(()=>{ const g = window.Arcade._dbg.ttt(); ' + s + ' })()');
 const shot = process.argv[2], clip = {x:300,y:40,width:770,height:760};
 const openIt = async (q, a) => { await q.evaluate(a+`.open('tictactoe')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(250); } await q.waitForTimeout(600); };
 const cell = (i, q) => (q || p).evaluate(i => { const r = document.querySelectorAll('[data-gp=ttt-cell]')[i].getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2}; }, i);
 const click = async i => { const c = await cell(i); await p.mouse.click(c.x, c.y); };
 const steady = q => (q || p).evaluate(() => { Math._r = Math._r || Math.random; Math.random = () => .99; });
 const plqQ = () => { const hh = document.querySelector('[data-gp=ttt-plq]'); if (hh) window.__ph = Math.round(hh.getBoundingClientRect().height) + '@' + hh.style.top; const bd = document.querySelector('[data-gp=ttt-wrap]').firstChild, B = bd.getBoundingClientRect(), x = bd.querySelector('[data-gp=ttt-plq]'); if (!x) return null; const q = x.getBoundingClientRect(), hit = (a, c) => !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom);
   const others = [...bd.querySelectorAll('[data-gp=ttt-grid], [data-gp=ttt-side], [data-gp=ttt-bar], [data-gp=ttt-info], [data-gp=ttt-rule], [data-gp=ttt-rec]')].filter(o => hit(q, o.getBoundingClientRect())).map(o => o.dataset.gp);
   return {tier:x.dataset.tier, txt:x.textContent, svg:x.querySelectorAll('svg').length, inside:q.left >= B.left && q.right <= B.right && q.top >= B.top && q.bottom <= B.bottom, others, fit:x.scrollWidth <= x.clientWidth + 1, sides:bd.querySelectorAll('[data-gp=ttt-side]').length, info:bd.querySelector('[data-gp=ttt-info]').textContent, infoFit:bd.querySelector('[data-gp=ttt-info]').scrollWidth <= bd.querySelector('[data-gp=ttt-info]').clientWidth + 1, vw:innerWidth, l:B.left, r:B.right}; };
 const cardQ = () => { const c = document.querySelector('[data-gp=ttt-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), hd = c.querySelector('[data-gp=ttt-hd]'); const ht = [...hd.children].map(x => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2)); const ac = c.querySelector('[data-gp=ttt-acorn]');
   return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, rt:r.right, vw:innerWidth, hdRow:Math.max(...ht) - Math.min(...ht) < 4 && hd.scrollWidth <= hd.clientWidth + 1, tabs:[...c.querySelectorAll('[data-tab]')].map(x => x.dataset.tab + x.dataset.on).join(),
     med:['c','s','d'].map(m => { const x = c.querySelector('[data-gp=ttt-med-' + m + ']'); return x ? x.dataset.medal + ':' + x.dataset.v + ':' + [...x.querySelectorAll('[data-tier]')].map(z => z.dataset.got).join('') + ':' + x.querySelectorAll('svg').length : ''; }).join(), pts:(c.querySelector('[data-gp=ttt-pts]') || {dataset:{}}).dataset.pts, acorn:ac ? ac.dataset.have + ac.dataset.on : '', acFit:ac ? ac.scrollWidth <= ac.clientWidth + 1 : null,
     looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have + x.dataset.on).join(), foc:[...c.querySelectorAll('[data-foc="1"]')].map(x => x.dataset.live).join(), live:[...c.querySelectorAll('[data-live]')].map(x => x.dataset.live).join()}; };
 const clean = t => !/[\u2190-\u21FF\u2460-\u27BF\u00D7\u2026\u2014]/.test(t) && !/\p{Extended_Pictographic}/u.test(t);
 const REC = q => (q || p).evaluate(() => localStorage.getItem('wl-ttt-rec'));
 const money = () => p.evaluate(`[${app}.P.tickets, ${app}.P.earned, (${app}.P.hi||{}).tictactoe || 0, JSON.stringify(${app}.P.stats||{}), JSON.stringify(${app}.P.plays||{})]`).then(v => v.join('|'));
 const card = q => (q || p).evaluate(cardQ);
 const endQ = q => (q || p).evaluate(() => { const e = document.querySelector('[data-gp=ttt-end]'); return e ? {txt:e.textContent, news:[...e.querySelectorAll('[data-gp=ttt-news]')].map(x => x.textContent).join('|'), line:(e.querySelector('[data-gp=ttt-medline]') || {}).textContent, ban:(document.querySelector('[data-gp=ttt-medban]') || {}).textContent, banSvg:document.querySelectorAll('[data-gp=ttt-medban] svg').length} : null; });

 // a record file from before this build: best streak 4 (bronze), 8 Three Stones wins (silver), 4 rounds for two (no medal)
 const OLD = {w:6, l:2, d:3, g:11, bs:4, v:{classic:{w:6, l:2, d:3}}, lk:'oar', sw:8, sl:1, sd:0, sg:9, sb:3, dg:4, dx:2, do:2, dd:0};
 await p.evaluate(o => { localStorage.setItem('wl-ttt-rec', JSON.stringify(o)); localStorage.removeItem('wl-ttt-var'); }, OLD);
 await openIt(p, app); await steady();
 let r = await G('return g'), d, t, f;
 ok('an old record file loads unchanged and is not rewritten; medals come from it: bronze, silver, none (3 points)', r.mode == 'c' && (await REC()) == JSON.stringify(OLD) && r.med.c == 1 && r.med.s == 2 && r.med.d == 0 && r.medPts == 3 && r.look == 'oar' && r.newMed == 0, r);
 f = await p.evaluate(plqQ);
 ok('the medal card beside the board: bronze, the next medal named, clear of everything, inside the board', f && f.tier == '1' && /MEDAL/.test(f.txt) && /NEXT AT\s*STREAK 5/.test(f.txt) && f.svg == 1 && f.inside && f.others.length == 0 && f.fit && f.sides == 0, f);
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip});
 await p.click('[data-gp=ttt-plq]'); await p.waitForTimeout(250);
 r = await G('return g'); t = await card();
 ok('a press on it opens the Medals page: four tabs on one line, the page fits, plain text', r.help && r.helpPage == 4 && t.tabs == '10,20,30,41,50' && t.hdRow && t.sh <= t.ch + 1 && clean(t.txt) && /pay no points and no tickets/.test(t.txt), t);
 ok('three rows with the record, the medals held and three drawn medals each', t.med == '1:4:100:3,2:8:110:3,0:4:000:3' && /Next medal: Silver at a streak of 5\./.test(t.txt) && /Next medal: Gold at 15 wins\./.test(t.txt) && /Next medal: Bronze at 5 rounds\./.test(t.txt), t.med);
 ok('3 medal points: the Acorns are shut, not in the Tab walk, and a click does nothing', t.pts == '3' && t.acorn == '00' && t.acFit && t.live == 'tab1,tab2,tab3,tab4,tab5,ok' && /5 points earn the Acorns marks/.test(t.txt), t);
 await p.click('[data-gp=ttt-acorn]'); await p.waitForTimeout(150); r = await G('return g'); ok('the shut Acorns stay shut', r.look == 'oar' && r.help, r.look);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip});
 for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); t = await card(); const f4 = t.foc;
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); t = await card(); const f5 = t.foc; await p.keyboard.press('Tab'); t = await card();
 ok('Tab walks the four tabs and Got it and comes round again', f4 == 'tab4' && f5 == 'ok' && t.foc == 'tab1', {f4, f5, f:t.foc});
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); t = await card();
 ok('Enter on the first tab: the Tic-Tac-Toe page keeps its six mark sets and still fits with four tabs', t.tabs == '11,20,30,40,50' && t.looks == 'twig10,oar11,arrow00,star00,stone10,leaf00' && t.sh <= t.ch + 1 && t.hdRow && !/Acorns/.test(t.txt), t);
 await p.click('[data-tab="2"]'); await p.waitForTimeout(200); t = await card(); const p2 = t.sh <= t.ch + 1 && t.hdRow;
 await p.click('[data-tab="3"]'); await p.waitForTimeout(200); t = await card();
 ok('the Three Stones and Two Players pages still fit', p2 && t.sh <= t.ch + 1 && t.hdRow, t);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); r = await G('return g').catch(() => null); ok('Escape leaves the card and the game stays open', r && !r.help, r);
 await p.keyboard.press('h'); await p.waitForTimeout(150); r = await G('return g'); ok('H still opens the page of the game you are in', r.help && r.helpPage == 1, r.helpPage); await p.keyboard.press('h'); await p.waitForTimeout(100);

 // a fifth win in a row: silver
 const m0 = await money();
 await G("g.set(['X','X',null,'O','O',null,null,null,null], 4)"); await click(2); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ(); f = await p.evaluate(plqQ); const m1 = await money();
 ok('a streak of 5 earns the silver medal: banner with a drawn medal, a line on the end card, the old score line', r.over && r.wins == 5 && r.rec.bs == 5 && r.med.c == 2 && r.newMed == 2 && r.medPts == 4 && /SILVER MEDAL/.test(d.ban) && d.banSvg == 1 && /Silver medal: a streak of 5/.test(d.news) && /New best streak: 5/.test(d.news) && /Streak 5 · \+500 points/.test(d.txt) && d.line == 'Next medal: Gold at a streak of 8.', {r, d});
 ok('the medal card shows silver at once; the round paid what it always paid', f.tier == '2' && /STREAK 8/.test(f.txt) && m1 != m0, {f, m0, m1});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip});
 await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 // a draw keeps the streak and gives no medal
 await G("g.set(['X','O','X','X','O','O','O','X',null], null)"); await click(8); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ(); ok('a draw: no medal news, no banner, the line still names gold', r.over && r.wins == 5 && !d.ban && !/medal:/.test(d.news) && d.line == 'Next medal: Gold at a streak of 8.', d);
 await p.keyboard.press('Enter'); await p.waitForTimeout(400);

 // Two Players: the fifth finished round is bronze, which makes 5 points: the Acorns (and the Leaves, both named)
 await p.click('[data-gp=ttt-duo]'); await p.waitForTimeout(300);
 r = await G('return g'); f = await p.evaluate(plqQ);
 ok('in Two Players the medal card moves above the side panel and shows this game (none yet)', r.mode == 'd' && r.wins == 5 && f.tier == '0' && /5 ROUNDS/.test(f.txt) && f.sides == 2 && f.others.length == 0 && f.inside && f.fit, f);
 const m2 = await money();
 for (const i of [0, 3, 1, 4]) { await click(i); await p.waitForTimeout(90); } await click(2); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ(); d.mark = await p.evaluate(() => document.querySelectorAll('[data-gp=ttt-mark]')[0].innerHTML.includes('#8A5A33'));
 ok('the fifth round for two: BRONZE MEDAL, 5 medal points, Leaves and Acorns both named, Acorns on the board at once', r.rec.dg == 5 && r.med.d == 1 && r.medPts == 5 && /BRONZE MEDAL/.test(d.ban) && /Bronze medal: 5 rounds/.test(d.news) && /New marks: Leaves and Acorns/.test(d.news) && r.look == 'acorn' && d.mark && d.line == 'Next medal: Silver at 12 rounds.', {r, d});
 ok('medals and Two Players pay nothing: tickets, score, plays and stats unchanged', (await money()) == m2 && r.wins == 5 && r.rec.g == 13, {m2});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip});
 await p.keyboard.press('Enter'); await p.waitForTimeout(400);
 await p.click('[data-gp=ttt-plq]'); await p.waitForTimeout(250); t = await card();
 ok('the Medals page: 5 points, the Acorns earned and in use, in the Tab walk', t.tabs == '10,20,30,41,50' && t.pts == '5' && t.acorn == '11' && t.med == '2:5:110:3,2:8:110:3,1:5:100:3' && t.live == 'tab1,tab2,tab3,tab4,tab5,look-acorn,ok' && t.sh <= t.ch + 1 && /You have earned the Acorns marks/.test(t.txt), t);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip});
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); await p.click('[data-look=twig]'); await p.waitForTimeout(150); r = await G('return g'); const tw = r.look;
 await p.click('[data-tab="4"]'); await p.waitForTimeout(200); t = await card(); const off = t.acorn;
 for (let i = 0; i < 6; i++) await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); t = await card(); r = await G('return g');
 ok('other marks picked on the first page, then the Acorns again by Tab and Enter; the card stays on the Medals page with the ring', tw == 'twig' && off == '10' && r.look == 'acorn' && r.help && r.helpPage == 4 && t.acorn == '11' && t.foc == 'look-acorn', {tw, off, t});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);

 // Three Stones: the last ten turns are counted
 await p.click('[data-gp=ttt-mode]'); await p.waitForTimeout(1300); r = await G('return g'); f = await p.evaluate(plqQ);
 ok('Three Stones: silver on the medal card, clear of the trays; no turn count early on', r.mode == 's' && f.tier == '2' && /15 WINS/.test(f.txt) && f.others.length == 0 && f.sides == 2 && !/turn \d+ of/.test(f.info), f);
 await G("g.set(['X','O','X','O','X','O',null,null,null], null, {turns:21})"); f = await p.evaluate(plqQ);
 ok('from turn 21 the status line counts the turns to the draw and still fits', /Your move: pick one of your marks · turn 22 of 30/.test(f.info) && f.infoFit, f.info);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip});
 await G("g.set(['X','X',null,'O','O',null,null,null,'X'], null, {turns:5})"); await click(8); await p.waitForTimeout(80); await click(2); await p.waitForTimeout(1500);
 r = await G('return g'); d = await endQ();
 ok('a ninth Three Stones win: no new medal, the end card names gold at 15', r.over && r.rec.sw == 9 && r.med.s == 2 && !d.ban && d.line == 'Next medal: Gold at 15 wins.', {r, d});
 await p.click('[data-gp=ttt-next]'); await p.waitForTimeout(1300);
 await p.click('[data-var=classic]'); await p.waitForTimeout(400);
 // a reload: nothing new is stored
 const before = await REC(); const keys = Object.keys(JSON.parse(before)).sort().join();
 ok('the record file gained no field (the marks picked may be acorn)', keys == Object.keys(OLD).sort().join() && JSON.parse(before).lk == 'acorn', keys);
 await click(4); await p.waitForTimeout(900); const live = (await G('return g')).s;
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800); await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await openIt(p, app);
 r = await G('return g'); f = await p.evaluate(plqQ);
 ok('after a reload: the saved round and its streak, the same record file, the same medals, the Acorns in use', r.mode == 'c' && r.wins == 5 && JSON.stringify(r.s) == JSON.stringify(live) && (await REC()) == before && r.med.c == 2 && r.med.s == 2 && r.med.d == 1 && r.look == 'acorn' && f.tier == '2', {r, f});
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}, save:SAVE}); const q = ph.p;
   await openIt(q, ph.app); await steady(q);
   let g = await G('return g', q), f2 = await q.evaluate(plqQ);
   ok('phone, a new player: no medals, an empty dashed medal, the first one named, the card fits the board', g.medPts == 0 && f2.tier == '0' && /STREAK 3/.test(f2.txt) && f2.inside && f2.others.length == 0 && f2.fit && f2.l >= -1 && f2.r <= f2.vw + 1, f2);
   if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
   await q.tap('[data-gp=ttt-plq]'); await q.waitForTimeout(400); let t2 = await card(q);
   ok('phone: a tap opens the Medals page, it fits, the tabs are on one line', t2 && t2.tabs == '10,20,30,41,50' && t2.sh <= t2.ch + 1 && t2.hdRow && t2.l >= 0 && t2.rt <= t2.vw + 1 && t2.med == '0:0:000:3,0:0:000:3,0:0:000:3' && t2.acFit, t2);
   if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await q.tap('[data-tab="1"]'); await q.waitForTimeout(300); t2 = await card(q); const pg1 = t2.sh <= t2.ch + 1 && t2.hdRow;
   await q.tap('[data-tab="2"]'); await q.waitForTimeout(300); t2 = await card(q); const pg2 = t2.sh <= t2.ch + 1;
   await q.tap('[data-tab="3"]'); await q.waitForTimeout(300); t2 = await card(q);
   ok('phone: the other three pages still fit', pg1 && pg2 && t2.sh <= t2.ch + 1, t2);
   await q.tap('[data-gp=ttt-ok]'); await q.waitForTimeout(200);
   await G("g.set(['X','X',null,'O','O',null,null,null,null], 2)", q); { const c = await cell(2, q); await q.touchscreen.tap(c.x, c.y); } await q.waitForTimeout(1500);
   g = await G('return g', q); const e = await endQ(q);
   ok('phone: a third win in a row is the bronze medal', g.wins == 3 && g.med.c == 1 && /BRONZE MEDAL/.test(e.ban) && /Bronze medal: a streak of 3/.test(e.news), {g, e});
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   // a record file that cannot be read is left alone
   await q.evaluate(ph.app+'.closeAll()'); await q.waitForTimeout(600);
   await q.evaluate(() => localStorage.setItem('wl-ttt-rec', 'not a record {'));
   await openIt(q, ph.app); await steady(q); g = await G('return g', q);
   await G("g.set(['X','X',null,'O','O',null,null,null,null], null)", q); { const c = await cell(2, q); await q.touchscreen.tap(c.x, c.y); } await q.waitForTimeout(1500);
   const g2 = await G('return g', q);
   ok('phone: an unreadable record file is left alone (no medals shown, the round still ends, the file untouched)', g.medPts == 0 && g2.over && g2.end && (await REC(q)) == 'not a record {', {g:g.med, over:g2.over});
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
