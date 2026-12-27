// Games Polish, lap 5: Beat Hopper (46l). Medals read from the records players already have (no new record field for them), the Medals card,
// the Lily pad for 6 medal points, a full combo mark on a song, a late note is counted once (Timing Window level 4 and 5),
// old records load unchanged, nothing new reaches the arcade score, the save is as before.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.rhythm, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const wn = q => q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /^Let.s play!$/.test(e.textContent.trim())); if (x) x.click(); });
 const open = async (q, a) => { await wn(q); await q.evaluate(a+`.open('rhythm')`); await q.waitForTimeout(1500); await wn(q); await q.waitForTimeout(200); };
 const reopen = async () => { await open(p, app); for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await W(300); } await W(900); await wn(p); await W(200); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=bh-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = (q, sel) => q.evaluate(sel => { const c = document.querySelector(sel); if (!c) return null; const k = c.firstChild, fe = document.activeElement, cr = k.getBoundingClientRect(), pd = k.querySelector('[data-pd]'), mp = k.querySelector('[data-gp=bh-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
     md:[...k.querySelectorAll('[data-md]')].map(x => x.dataset.md + x.dataset.m + ':' + x.dataset.v + ':' + [...x.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(), lims:[...k.querySelectorAll('[data-tier]')].map(t => t.textContent).join(),
     pts:mp ? mp.dataset.pts : null, pd:pd ? pd.dataset.open + pd.dataset.on + (pd.dataset.live || '0') : null, pdTxt:pd ? pd.textContent : '', fc:[...k.querySelectorAll('[data-fc]')].map(x => x.dataset.fc).join(''), live:[...k.querySelectorAll('[data-live]')].map(x => x.dataset.fid || x.dataset.gp || (x.dataset.bk != null ? 'bk' + x.dataset.bk : '?')).join(),
     foc:c.contains(fe) ? (fe.dataset.fid || (fe.dataset.bk != null ? 'bk-' + fe.dataset.bk : fe.dataset.gp) || '?') : '', kb:[...k.querySelectorAll('[data-kb]')].length,
     inside:[...k.querySelectorAll('button, [data-tier]')].every(x => { const r = x.getBoundingClientRect(); return r.left >= cr.left - 1 && r.right <= cr.right + 1; })}; }, sel);
 const medCard = q => card(q, '[data-gp=bh-med]'), helpCard = q => card(q, '[data-gp=bh-card]'), bookCard = q => card(q, '[data-gp=bh-book]');
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.P.tickets, a.P.earned, (a.P.high||{}).rhythm, (a.P.plays||{}).rhythm]); })()');
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['rhythm'] || null)`);
 const lsRaw = () => p.evaluate(() => localStorage.getItem('wl-rhythm-rec'));
 // an old record file (lap 4 fields only): 9 stars, nothing else near a medal
 const OLD = JSON.stringify({sg:3, bc:22, bp:9, bt:41, n:200, pn:80, sh:'leaf', sb:{1:{s:3, p:9000}, 2:{s:3, p:8000}, 3:{s:2, p:7000}, 4:{s:1, p:600}}, bd:6, ht:'straw', hd:11});
 await p.evaluate(v => localStorage.setItem('wl-rhythm-rec', v), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged and is not rewritten', (await lsRaw()) === OLD && r.rec.bc == 22 && r.hat == 'straw' && r.stars == 9 && r.shape == 'leaf', r.rec);
 ok('five medals; the old records bring Bronze for the stars only (1 point), the old pad', r.MED.length == 5 && r.med.join() == '0,0,0,1,0' && r.mpts == 1 && r.padOn === false && r.LILY_NEED == 6 && !r.newMd, {med:r.med, mpts:r.mpts});
 ok('every medal has three rising limits', r.MED.every(e => e.lim.length == 3 && e.lim[0] > 0 && e.lim[0] < e.lim[1] && e.lim[1] < e.lim[2]), r.MED);
 // the How to play card has a Medals button; the Medals card
 await p.keyboard.press('h'); await W(250); c = await helpCard(p);
 ok('How to play still fits, names Medals, and has a Medals button before Got it', c && /Medals are below/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.emoji && /sh-tile,sh-leaf,tomed,bh-ok$/.test(c.live), c);
 await p.click('[data-gp=bh-tomed]'); await W(250); c = await medCard(p); r = await H('return g');
 ok('the Medals button opens the Medals card: five rows, the limits, it fits, no emoji', c && !(await helpCard(p)) && r.helpOpen && c.md == 'c0:22:000,p0:9:000,t0:41:000,s1:9:100,f0:0:000' && c.lims == '25,60,120,20,50,100,1:00,2:00,3:00,5,10,14,1,3,6' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.inside && !c.emoji && /Your best: 0:41 in one endless song/.test(c.txt) && /Star Dancer\s+\u00b7\s+Bronze/.test(c.txt), c);
 ok('1 of 15 medal points; the Lily pad is shut', c.pts == '1' && /Medal points: 1 of 15/.test(c.txt) && c.pd == '000' && /6 medal points/.test(c.pdTxt) && /Reach 6 medal points/.test(c.txt), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip:clip(B)});
 await p.click('[data-pd]', {force:true}); await W(150); r = await H('return g'); ok('a press on the shut Lily pad does nothing and writes nothing', r.padOn === false && r.rec.pd === undefined && (await lsRaw()) === OLD, r.rec);
 await p.keyboard.press('Tab'); await W(80); c = await medCard(p); ok('Tab skips the shut pad: How to play is first', c.foc == 'tohelp' && c.kb == 1, c);
 await p.keyboard.press('Tab'); await W(80); c = await medCard(p); ok('then Got it', c.foc == 'bh-ok', c);
 await p.keyboard.press('Tab'); await W(80); c = await medCard(p); ok('and round again', c.foc == 'tohelp', c);
 await p.keyboard.press('Enter'); await W(250); c = await helpCard(p); ok('Enter on How to play goes back, with the ring on Medals', c && !(await medCard(p)) && c.foc == 'tomed', c);
 await p.keyboard.press('Enter'); await W(250); c = await medCard(p); ok('Enter on Medals opens it again', !!c && c.foc == 'tohelp', c);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press(' '); await W(200); r = await H('return g'); c = await helpCard(p); ok('an arrow starts nothing under the card; Space presses the ringed button', r.st == 'ready' && !!c, r.st);
 await p.keyboard.press('Enter'); await W(200); await p.keyboard.press('H'); await W(200); r = await H('return g'); ok('H closes the Medals card and starts nothing', !(await medCard(p)) && !(await helpCard(p)) && r.st == 'ready' && !r.helpOpen, r.st);
 await p.keyboard.press('h'); await W(200); await p.click('[data-gp=bh-tomed]'); await W(200); await p.keyboard.press('Escape'); await W(250); ok('Escape leaves the Medals card and the game stays open', !(await medCard(p)) && !!(await H('return g.st')));
 // the endless song: a medal for the combo comes with a banner
 const sh0 = await shell();
 await p.keyboard.press(' '); await W(300); await H('h.clear(); h.set({combo:23}); return 1');
 await H('h.put(0, 0); return 1'); await p.keyboard.press('ArrowLeft'); await W(60); r = await H('return g'); ok('combo 24: a new best, no medal yet', r.rec.bc == 24 && r.med[0] == 0 && !r.newMd && !/MEDAL/.test(r.banTxt), {bc:r.rec.bc, ban:r.banTxt});
 await H('h.put(1, 0); return 1'); await p.keyboard.press('ArrowDown'); await W(60); r = await H('return g');
 ok('combo 25: BRONZE MEDAL: BIG COMBO', r.rec.bc == 25 && r.med[0] == 1 && r.newMd && r.newMd.k == 'c' && r.newMd.m == 1 && r.banTxt == 'BRONZE MEDAL: BIG COMBO' && r.banT > 1 && r.mpts == 2 && JSON.parse(await lsRaw()).bc == 25, {bc:r.rec.bc, md:r.newMd, ban:r.banTxt});
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await H('h.put(2, 0); return 1'); await p.keyboard.press('ArrowUp'); await W(60); r = await H('return g'); ok('the next hit does not say it again', r.rec.bc == 26 && r.newMd.m == 1 && r.med[0] == 1, r.newMd);
 // rough spot: with the Timing Window at level 5 a late note is counted once
 await H('h.clear(); return 1'); const ms0 = (await H('return g')).missAll, sc0 = (await H('return g')).score;
 await p.evaluate(() => { window.Arcade.__upg0 = window.Arcade.upg; window.Arcade.upg = Object.assign({}, window.Arcade.upg, {timing:5}); });
 // put a note d seconds back, let the game run until it is `late` seconds late, then (tap) tap its side in the same breath
 const lateTap = (d, late, tap) => p.evaluate(async ([d, late, tap]) => { const h = window.Arcade._dbg.rhythm; h.clear(); const g0 = h.gp(), at = g0.songT - d; h.put(3, -d); while (h.gp().songT - at < late) await new Promise(r => requestAnimationFrame(r)); const g1 = h.gp(); if (tap) h.tap(3); const g2 = h.gp();
   return {late:g1.songT - at, missed:g1.missAll - g0.missAll, miss:g1.miss - g0.miss, j:g2.judge, pts:g2.score - g1.score, missed2:g2.missAll - g0.missAll, combo:g2.combo}; }, [d, late, tap]);
 let lt; for (let i = 0; i < 4; i++) { lt = await lateTap(.235, .256, true); if (lt.late < .279) break; }
 ok('level 5: a note 0.26 s late is not yet missed, and a tap still hits it (GOOD) with no stamina lost', lt.late > .25 && lt.late < .28 && lt.missed == 0 && lt.miss == 0 && lt.j == 'GOOD' && lt.pts >= 50 && lt.missed2 == 0, lt);
 lt = await lateTap(.27, .3, true); ok('a note 0.3 s late is missed once, and a missed note cannot be hit for points afterwards', lt.missed == 1 && lt.miss == 1 && lt.j == 'MISS' && lt.pts == 0 && lt.missed2 == 1 && lt.combo == 0, lt);
 await p.evaluate(() => { window.Arcade.upg = window.Arcade.__upg0; });
 lt = await lateTap(.235, .256, false); ok('without the upgrade a note is missed after 0.25 s as before', lt.missed == 1, lt);
 // the end of the endless song: Perfect Ear and Long Dance
 await H('h.clear(); h.set({perf:20, songT:61, miss:g.maxMiss - 1}); h.put(1, -.3); return 1'); await W(400); r = await H('return g');
 ok('the song ends: Bronze for 20 Perfects and for 1:01, named on the end screen', r.st == 'over' && r.book == 0 && r.rec.bp == 20 && r.rec.bt == 61 && r.med.join() == '1,1,1,1,0' && r.mpts == 4 && /^New: the Bronze medal: /.test(r.mline) && !r.lilyNew && r.padOn === false, {st:r.st, med:r.med, line:r.mline, rec:r.rec});
 const sh1 = JSON.parse(await shell()); ok('the endless song still reaches the arcade (tickets for its score)', sh1[0] > JSON.parse(sh0)[0], {sh0, sh1});
 await W(1000); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 const sh2 = await shell();
 // Song 5 with every note: FULL COMBO (Bronze) and 12 stars (Silver) make 7 points: the Lily pad
 await p.keyboard.press('b'); await W(250); c = await bookCard(p); ok('the Song Book still fits; no song has the full combo band yet', c && c.fc == '00000' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && /a green band/.test(c.txt), c);
 await p.click('[data-bk="5"]'); await W(350); r = await H('return g'); ok('Song 5 starts; the medal note of the last song is gone', r.st == 'play' && r.book == 5 && !r.newMd && r.mline == '', r.newMd);
 await H('let n = 0; while (h.hitNext()) n++; return n'); await W(3200); r = await H('return g');
 ok('FULL COMBO: Bronze Full Combo, Silver Star Dancer and (162 in a row) Gold Big Combo: 8 points, the Lily pad is put on', r.st == 'over' && r.bkFull && r.rec.fc == 1 && r.rec.sb[5].f === 1 && r.rec.sb[5].s == 3 && r.stars == 12 && r.med.join() == '3,1,1,2,1' && r.mpts == 8 && r.rec.pd === 1 && r.lilyNew && r.padOn === true && /^New: the Gold medal: Big Combo\. It brings the Lily pad!$/.test(r.mline) && r.rec.sb[4].f === undefined && r.rec.sb[1].p == 9000, {full:r.bkFull, med:r.med, mpts:r.mpts, pd:r.rec.pd, line:r.mline, sb:r.rec.sb});
 ok('a written song still moves nothing in the arcade', (await shell()) == sh2, {now:await shell(), sh2});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await W(1000); await p.keyboard.press('b'); await W(250); c = await bookCard(p); ok('the Song Book marks Song 5 with the band and still fits', c && c.fc == '00001' && c.sh <= c.ch + 1 && c.inside, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await W(200);
 // the Medals card with the pad open
 await p.keyboard.press('h'); await W(200); await p.click('[data-gp=bh-tomed]'); await W(250); c = await medCard(p);
 ok('Medals card: 8 points, the Lily pad open and on, it fits', c && c.pts == '8' && c.pd == '111' && /Lily pad: on/.test(c.pdTxt) && c.md == 'c3:162:111,p1:20:100,t1:61:100,s2:12:110,f1:1:100' && /Your best: 1 full combo in the Song Book/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.inside && /pd,tohelp,bh-ok$/.test(c.live), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await W(80); await p.keyboard.press('Enter'); await W(250); c = await medCard(p); r = await H('return g');
 ok('Enter on the ringed pad takes it off and the ring stays', c && c.pd == '101' && /Lily pad: off/.test(c.pdTxt) && c.foc == 'pd' && r.padOn === false && r.rec.pd === 0 && JSON.parse(await lsRaw()).pd === 0, {c, pd:r.rec.pd});
 await p.click('[data-pd]'); await W(250); c = await medCard(p); r = await H('return g'); ok('a click puts it on again, no ring', c && c.pd == '111' && r.padOn === true && r.rec.pd === 1 && c.kb == 0, {c, pd:r.rec.pd});
 await p.click('[data-gp=bh-ok]'); await W(200);
 // a worse run lowers nothing
 await p.keyboard.press('b'); await W(200); await p.click('[data-bk="4"]'); await W(300); await H('h.set({songT:g.bkEnd - .05}); return 1'); await W(400); r = await H('return g');
 ok('a song with nothing hit takes no medal, no mark and no pad away', r.st == 'over' && r.bkStars == 0 && r.med.join() == '3,1,1,2,1' && r.rec.sb[5].f === 1 && r.rec.fc == 1 && r.padOn === true && !r.newMd && r.mline == '', {med:r.med, rec:r.rec});
 // the endless song on the Lily pad, the save, a reload
 await W(1000); await p.keyboard.press('b'); await W(250); await p.click('[data-bk="0"]'); await W(400); r = await H('return g'); ok('the endless song starts from the book', r.st == 'play' && r.book == 0 && r.score == 0, r.st);
 await W(900); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H('h.clear(); return 1'); for (let i = 0; i < 3; i++) { await H('h.put('+i+', 0); return 1'); await p.keyboard.press(['ArrowLeft','ArrowDown','ArrowUp'][i]); await W(40); }
 r = await H('return g'); ok('hits score as before (3 Perfects = 300)', r.score == 300 && r.combo == 3, {sc:r.score});
 await p.keyboard.press('Enter'); await W(100); await p.evaluate(app+'.closeAll()'); await W(700); const s1 = await saved();
 ok('a paused endless song is saved with its old fields only', s1 && /"score":300/.test(s1) && /"v":1/.test(s1) && !/newMd|padOn|lily|"pd"|MED/.test(s1), String(s1).slice(0, 200));
 await p.reload(); await W(5000); await reopen(); r = await H('return g');
 ok('after a reload the saved song, the medals, the mark and the pad are still there', r.st == 'ready' && r.score == 300 && r.pend && r.med.join() == '3,1,1,2,1' && r.mpts == 8 && r.padOn === true && r.rec.sb[5].f === 1 && r.rec.pd === 1, {med:r.med, rec:r.rec});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // a record file that cannot be read: no medals, nothing written
 await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(() => localStorage.setItem('wl-rhythm-rec', '{broken')); await reopen(); r = await H('return g');
 ok('a record file that cannot be read: no medals, the old pad', r.recBad === true && r.med.join() == '0,0,0,0,0' && r.mpts == 0 && r.padOn === false, r.med);
 await H('h.medCard(); return 1'); await W(250); c = await medCard(p);
 ok('the Medals card says so and the file is left exactly as it is', (c ? /could not be read/.test(c.txt) && c.pd == '000' && c.sh <= c.ch + 1 : (await H('return g.st')) != 'ready') && (await lsRaw()) === '{broken', {c, raw:await lsRaw()});
 // phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await q.evaluate(() => { localStorage.setItem('wl-rhythm-rec', JSON.stringify({sg:9, bc:130, bp:55, bt:200, fc:3, sb:{1:{s:3, p:5000, f:1}, 2:{s:3, p:10}, 3:{s:3, p:10}, 4:{s:3, p:10}, 5:{s:2, p:10}}, ht:'crown'})); }); await open(q, ph.app); const HQ = mk(q);
   let P = await box(q), t = await HQ('return g'); ok('phone: Gold, Silver, Gold, Gold, Silver = 13 points, the pad waits to be put on', t.med.join() == '3,2,3,3,2' && t.mpts == 13 && t.padOn === false, t.med);
   await q.touchscreen.tap(P.x + (t.HB.x + t.HB.w/2)*P.k, P.y + (t.HB.y + t.HB.h/2)*P.k); await q.waitForTimeout(300); let k = await helpCard(q); ok('phone: How to play fits with the Medals button', k && /see Medals below/.test(k.txt) && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside, k);
   await q.tap('[data-gp=bh-tomed]'); await q.waitForTimeout(300); k = await medCard(q); ok('phone: the Medals card fits', k && k.pts == '13' && k.pd == '101' && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside, k);
   if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.tap('[data-pd]'); await q.waitForTimeout(250); t = await HQ('return g'); k = await medCard(q); ok('phone: a tap puts the Lily pad on, no ring', t.padOn === true && t.rec.pd === 1 && k && k.pd == '111' && k.kb == 0, {pd:t.rec.pd, k});
   await q.tap('[data-gp=bh-ok]'); await q.waitForTimeout(250); await q.touchscreen.tap(P.x + (t.SBB.x + t.SBB.w/2)*P.k, P.y + (t.SBB.y + t.SBB.h/2)*P.k); await q.waitForTimeout(300); k = await bookCard(q); ok('phone: the Song Book fits with a band on Song 1', k && k.fc == '10000' && k.sh <= k.ch + 1 && k.sw <= k.cw + 1, k);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);
})();
