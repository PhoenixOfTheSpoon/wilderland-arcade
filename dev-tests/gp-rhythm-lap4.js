// Games Polish, lap 4: Beat Hopper (44y). H and B open and close the two cards, Tab stays in a card with a ring that keeps its place,
// Song 5 (Lantern Leap: long notes and double notes, never more than two sides at once), FULL COMBO, the Feather cap for 12 stars,
// old records load unchanged, nothing here reaches the arcade score, the endless song and its save are as before.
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
 const card = (q, sel) => q.evaluate(sel => { const c = document.querySelector(sel); if (!c) return null; const k = c.firstChild, fe = document.activeElement, cr = k.getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), songs:[...k.querySelectorAll('[data-bk]')].map(x => x.dataset.bk + (x.dataset.open || '')).join(), stars:[...k.querySelectorAll('[data-stars]')].map(x => x.dataset.stars).join(), hats:[...k.querySelectorAll('[data-ht]')].map(x => x.dataset.ht + x.dataset.open).join(),
     foc:c.contains(fe) ? (fe.dataset.fid || (fe.dataset.bk != null ? 'bk-' + fe.dataset.bk : fe.dataset.gp) || '?') : '', ring:c.contains(fe) ? getComputedStyle(fe).outlineStyle + ' ' + getComputedStyle(fe).outlineWidth : '', kb:[...k.querySelectorAll('[data-kb]')].length,
     inside:[...k.querySelectorAll('button')].every(x => { const r = x.getBoundingClientRect(); return r.left >= cr.left - 1 && r.right <= cr.right + 1; })}; }, sel);
 const bookCard = q => card(q, '[data-gp=bh-book]'), helpCard = q => card(q, '[data-gp=bh-card]');
 const shell = () => p.evaluate('(()=>{ const a = '+app+'; return JSON.stringify([a.state.liveScore, a.P.tickets, a.P.earned, (a.P.high||{}).rhythm, (a.P.plays||{}).rhythm]); })()');
 const saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['rhythm'] || null)`);
 const lsRaw = () => p.evaluate(() => localStorage.getItem('wl-rhythm-rec'));
 const mid = (r, B) => at(B, r.x + r.w/2, r.y + r.h/2);
 // an old record file (lap 3 fields only): a star in each of the four songs, the straw hat picked
 const OLD = JSON.stringify({sg:3, bc:22, bp:9, bt:41, n:200, pn:80, sh:'leaf', sb:{1:{s:3, p:9000}, 2:{s:3, p:8000}, 3:{s:2, p:7000}, 4:{s:1, p:600}}, bd:6, ht:'straw', hd:11});
 await p.evaluate(v => localStorage.setItem('wl-rhythm-rec', v), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads unchanged and is not rewritten', (await lsRaw()) === OLD && r.rec.bc == 22 && r.hat == 'straw' && r.stars == 9 && r.shape == 'leaf', r.rec);
 ok('five songs, 15 stars, five hats', r.songs == 5 && r.STARMAX == 15 && r.hats.join() == 'none,straw,flower,crown,feather', r);
 // the written song itself
 const S5 = await H('return h.songStr(5)'); let taps = 0, longs = 0, doubles = 0, clash = 0, three = 0; const busy = {};
 for (let j = 0; j < S5.length; j++) { const ch = S5[j], lo = 'ldur'.indexOf(ch), up = 'LDUR'.indexOf(ch); for (const k in busy) if (busy[k] <= j) delete busy[k];
   const lanes = lo >= 0 ? [lo] : up >= 0 ? [up] : ch == '1' ? [0, 3] : ch == '2' ? [2, 1] : []; if (ch != '.' && !lanes.length) clash += 100; lanes.forEach(l => { if (busy[l] != null) clash++; }); if (lanes.length + Object.keys(busy).length > 2) three++; if (lanes.length == 2) doubles++; if (lo >= 0) { longs++; busy[lo] = j + 4; } taps += lanes.length; }
 ok('Song 5 is written in whole 16-step lines, mixes long and double notes, never taps a held side and never needs three sides at once', S5.length % 16 == 0 && S5.length >= 256 && longs >= 20 && doubles >= 15 && taps >= 150 && clash == 0 && three == 0, {len:S5.length, longs, doubles, taps, clash, three});
 console.log('  song 5: ' + S5.length + ' steps, ' + taps + ' notes, ' + longs + ' long, ' + doubles + ' double');
 if (shot) await p.screenshot({path:shot.replace('.png','-0.png'), clip:clip(B)});
 // H and the How to play card
 await p.keyboard.press('h'); await W(250); c = await helpCard(p); r = await H('return g');
 ok('H opens How to play; it tells about H, B and Tab, fits, no emoji', c && r.st == 'ready' && /H opens this card, B the Song Book/.test(c.txt) && /Tab walks/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.emoji && c.kb == 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('b'); await W(150); ok('B under the How to play card does nothing', !!(await helpCard(p)) && !(await bookCard(p)));
 await p.keyboard.press('Tab'); await W(80); c = await helpCard(p); ok('Tab puts a ring on the first open button', c.foc == 'sh-tile' && /solid 3px/.test(c.ring) && c.kb == 1, c);
 await p.keyboard.press('Tab'); await W(80); c = await helpCard(p); ok('Tab again: the next open shape', c.foc == 'sh-leaf', c);
 await p.keyboard.press('Tab'); await W(80); c = await helpCard(p); ok('locked shapes are skipped: Medals is next (46l)', c.foc == 'tomed', c);
 await p.keyboard.press('Tab'); await W(80); c = await helpCard(p); ok('then Got it', c.foc == 'bh-ok', c);
 await p.keyboard.press('Tab'); await W(80); c = await helpCard(p); ok('Tab goes round inside the card', c.foc == 'sh-tile', c);
 await p.keyboard.press('Shift+Tab'); await W(80); c = await helpCard(p); ok('Shift+Tab goes back', c.foc == 'bh-ok', c);
 await p.keyboard.press('Shift+Tab'); await W(80); await p.keyboard.press('Shift+Tab'); await W(80); await p.keyboard.press('Shift+Tab'); await W(80);   /* 46l: one more, the Medals button sits before Got it */ await p.keyboard.press('Enter'); await W(200); c = await helpCard(p); r = await H('return g');
 ok('Enter on a ringed shape picks it and the ring keeps its place', c && r.shape == 'tile' && r.rec.sh == 'tile' && c.foc == 'sh-tile' && /solid 3px/.test(c.ring), {c, sh:r.shape});
 await p.keyboard.press('Tab'); await W(80); await p.keyboard.press(' '); await W(200); c = await helpCard(p); r = await H('return g'); ok('Space picks too', c && r.shape == 'leaf' && c.foc == 'sh-leaf', {c, sh:r.shape});
 await p.mouse.click(...at(B, 240, 60)); await W(120); c = await helpCard(p); ok('a mouse press on the card takes the ring away', c && c.kb == 0, c);
 await p.keyboard.press('H'); await W(200); r = await H('return g'); ok('H closes the card again and starts nothing', !(await helpCard(p)) && r.st == 'ready', r);
 // B and the Song Book
 await p.keyboard.press('b'); await W(250); c = await bookCard(p);
 ok('B opens the Song Book: five songs, Song 5 open (a star in Song 4), 9 of 15 stars, fits, no emoji', c && /Five written songs/.test(c.txt) && /Songs 4 and 5 have long notes/.test(c.txt) && /FULL COMBO/.test(c.txt) && /Lantern Leap/.test(c.txt) && /116 beats a minute/.test(c.txt) && /9 of 15 stars/.test(c.txt) && c.songs == '11,21,31,41,51,0' && c.stars == '3,3,2,1,0' && c.hats == 'none1,straw1,flower1,crown1,feather0' && /12 stars/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.inside && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('h'); await W(150); ok('H under the Song Book does nothing', !!(await bookCard(p)) && !(await helpCard(p)));
 for (let i = 0; i < 9; i++) { /* 48p: one more, the Practice button sits before Endless song */ await p.keyboard.press('Tab'); await W(50); } c = await bookCard(p); ok('Tab walks the five Play buttons, Practice, Endless song, then the open hats', c.foc == 'ht-straw' && c.kb == 1, c);
 await p.keyboard.press('Enter'); await W(200); c = await bookCard(p); r = await H('return g'); ok('Enter on a ringed hat wears it and the ring stays', c && r.hat == 'straw' && c.foc == 'ht-straw', c);
 await p.keyboard.press('Tab'); await W(50); await p.keyboard.press('Tab'); await W(50); await p.keyboard.press('Tab'); await W(50); c = await bookCard(p); ok('the locked Feather cap is skipped', c.foc == 'bh-ok', c);
 await p.keyboard.press('B'); await W(200); ok('B closes the Song Book', !(await bookCard(p)));
 await p.keyboard.press('b'); await W(200); await p.keyboard.press('Escape'); await W(250); ok('Escape leaves the card and the game stays open', !(await bookCard(p)) && !!(await H('return g.st')));
 // Song 5 by keyboard only
 const sh0 = await shell();
 await p.keyboard.press('b'); await W(200); for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); await W(40); } c = await bookCard(p); ok('the ring is on Song 5', c.foc == 'bk-5', c);
 await p.keyboard.press('Enter'); await W(350); r = await H('return g');
 ok('Enter starts Song 5', r.st == 'play' && r.book == 5 && /LANTERN LEAP/.test(r.banTxt) && r.bkTotal == taps && r.bkHolds == longs && !(await bookCard(p)), {st:r.st, book:r.book, tot:r.bkTotal, taps, bh:r.bkHolds, longs});
 await p.keyboard.press('h'); await p.keyboard.press('b'); await W(150); ok('H and B do nothing during a song', !(await helpCard(p)) && !(await bookCard(p)) && (await H('return g.st')) == 'play');
 const beat = 60/116; ok('its long notes are two beats long', r.long.length == longs && r.long.every(n => Math.abs(n.len - 2*beat) < 1e-6), r.long.slice(0,2));
 await W(900); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a long note with a tap on another side inside it (line 7: l.U.D.U.)
 const l7 = r.long.find(n => n.lane == 0 && Math.abs(n.at - (4*beat + (6*16)*beat/2)) < 1e-6); ok('the long note of line 7 is where the song string says', !!l7, r.long.slice(8, 12));
 await H('h.set({songT:'+(l7.at - 1.2)+'}); return 1'); await W(150); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.set({songT:'+l7.at+'}); return 1'); await p.keyboard.down('ArrowLeft'); await W(60); await H('h.set({songT:'+(l7.at + beat)+'}); return 1'); await p.keyboard.press('ArrowUp'); await W(60); r = await H('return g');
 ok('holding one side and tapping another', r.held.join() == '1,0,0,0' && r.combo >= 1 && r.perf == 2 && r.score == 200, r);
 await H('h.set({songT:'+(l7.at + l7.len + .01)+'}); return 1'); await W(120); await p.keyboard.up('ArrowLeft'); r = await H('return g'); ok('held to the end: HELD', r.holds == 1 && r.judge == 'HELD' && r.score == 250, r);
 ok('a Song Book song is never the saved song', (await H('return h.snapNow()')) === null);
 // the rest of the song: every note hit. The first lines were skipped, so this is not a full combo.
 await H('let n = 0; while (h.hitNext()) n++; return n'); await W(3200); r = await H('return g');
 ok('the song ends with its own record; skipped notes mean no FULL COMBO', r.st == 'over' && r.book == 5 && !r.bkFull && r.rec.sb[5] && r.rec.sb[5].p == r.score && !r.rec.fc && r.rec.sb[4].p == 600 && r.rec.sb[1].s == 3, {st:r.st, full:r.bkFull, sb:r.rec.sb, fc:r.rec.fc});
 const st1 = r.rec.sb[5].s;
 // again from the top, every note: FULL COMBO, three stars, 12 stars in all, the Feather cap
 await W(1000); await p.keyboard.press(' '); await W(300); r = await H('return g'); ok('Space dances Song 5 again', r.st == 'play' && r.book == 5 && r.songT < 1, r);
 await H('let n = 0; while (h.hitNext()) n++; return n'); r = await H('return g'); ok('every note hit and every long note held', r.perf + r.good == taps && r.holds == longs && r.missAll == 0, {pg:r.perf + r.good, taps, holds:r.holds, longs, m:r.missAll});
 await W(3200); r = await H('return g');
 ok('FULL COMBO: three stars, counted, 12 stars in all, the Feather cap is put on', r.st == 'over' && r.bkFull && r.bkStars == 3 && r.rec.fc == 1 && r.rec.sb[5].s == 3 && r.stars == 12 && r.bkHat == 'Feather cap' && r.hat == 'feather' && r.rec.ht == 'feather', {full:r.bkFull, st:r.bkStars, fc:r.rec.fc, stars:r.stars, hat:r.hat, st1});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('the arcade score, tickets, earnings, high score and plays did not move', (await shell()) == sh0, {now:await shell(), sh0});
 await W(1000); await p.keyboard.press('b'); await W(250); c = await bookCard(p);
 ok('B on the end screen: the card with five hats open fits', c && c.hats == 'none1,straw1,flower1,crown1,feather1' && c.stars == '3,3,2,1,3' && /12 of 15 stars/.test(c.txt) && c.sh <= c.ch + 1 && c.inside, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // a worse run never lowers anything
 for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); await W(40); } await p.keyboard.press('Enter'); await W(300); r = await H('return g'); ok('Song 4 started from the ring', r.st == 'play' && r.book == 4, r);
 await H('h.set({songT:g.bkEnd - .05}); return 1'); await W(400); r = await H('return g');
 ok('a song with nothing hit takes no star, no points and no hat away', r.st == 'over' && r.bkStars == 0 && !r.bkFull && r.rec.sb[4].s == 1 && r.rec.sb[4].p == 600 && r.stars == 12 && r.hat == 'feather' && r.rec.fc == 1, r.rec);
 // the endless song is as before
 await W(1000); await p.keyboard.press('b'); await W(250); for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); await W(40); } c = await bookCard(p); ok('the ring is on Endless song', c.foc == 'bk-0', c);
 await p.keyboard.press(' '); await W(400); r = await H('return g'); ok('Space on it starts the endless song', r.st == 'play' && r.book == 0 && r.score == 0, r);
 await W(1000); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.clear(); return 1');
 for (let i = 0; i < 3; i++) { await H('h.put('+i+', 0); return 1'); await p.keyboard.press(['ArrowLeft','ArrowDown','ArrowUp'][i]); await W(40); }
 r = await H('return g'); const live = () => p.evaluate(app+'.state.liveScore'); ok('hits score as before (3 Perfects = 300) and reach the arcade score', r.score == 300 && r.combo == 3 && (await live()) == 300 && r.long.length == 0, {r, live:await live()});
 await p.keyboard.press('Enter'); await W(100); await p.evaluate(app+'.closeAll()'); await W(700); const s1 = JSON.parse(await saved()), keys = Object.keys((s1 && (s1.data || s1)) || {});
 ok('a paused endless song is saved with its old fields only', s1 && /"score":300/.test(JSON.stringify(s1)) && /"v":1/.test(JSON.stringify(s1)) && !/"len"|bkFull|kbFoc/.test(JSON.stringify(s1)), JSON.stringify(s1).slice(0, 200));
 await p.reload(); await W(5000); await reopen(); r = await H('return g');
 ok('after a reload the saved song and every record are still there', r.st == 'ready' && r.score == 300 && r.pend && r.rec.sb[5].s == 3 && r.rec.fc == 1 && r.stars == 12 && r.hat == 'feather' && r.rec.hd >= 11 + longs, r.rec);
 await p.keyboard.press('b'); await W(250); c = await bookCard(p); ok('over a waiting saved song B opens the book but no written song can start', c && c.songs == '10,20,30,40,50,0' && /Continue your saved song first/.test(c.txt) && c.sh <= c.ch + 1, c);
 await p.keyboard.press('Tab'); await W(60); c = await bookCard(p); ok('the ring goes straight to Continue it', c.foc == 'bk-0', c);
 await p.keyboard.press('Enter'); await W(250); r = await H('return g'); ok('Enter continues the saved song with the count-in', r.st == 'play' && r.score == 300 && r.combo == 3 && r.cntT > 1 && r.book == 0, r);
 // a record file that cannot be read is never overwritten
 await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(() => localStorage.setItem('wl-rhythm-rec', '{broken')); await reopen(); r = await H('return g');
 await p.keyboard.press('h'); await W(200); await p.keyboard.press('Tab'); await W(60); await p.keyboard.press('Enter'); await W(150); await p.keyboard.press('Escape'); await W(150);
 ok('a record file that cannot be read is left exactly as it is', (await lsRaw()) === '{broken' && r.recBad === true, await lsRaw());
 // phone
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await q.evaluate(() => { localStorage.setItem('wl-rhythm-rec', JSON.stringify({sg:2, sb:{1:{s:3, p:5000}, 2:{s:3, p:10}, 3:{s:3, p:10}, 4:{s:3, p:10}}, ht:'crown'})); }); await open(q, ph.app); const HQ = mk(q);
   let P = await box(q), t = await HQ('return g'); if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
   await q.touchscreen.tap(...mid(t.HB, P)); await q.waitForTimeout(300); let k = await helpCard(q); ok('phone: How to play fits and does not talk about keys', k && !/H opens/.test(k.txt) && k.sh <= k.ch + 1, k);
   await q.tap('[data-gp=bh-ok]'); await q.waitForTimeout(250);
   await q.touchscreen.tap(...mid(t.SBB, P)); await q.waitForTimeout(300); k = await bookCard(q);
   ok('phone: the Song Book card with five songs and five hats fits', k && k.songs == '11,21,31,41,51,0' && k.hats == 'none1,straw1,flower1,crown1,feather1' && k.sh <= k.ch + 1 && k.sw <= k.cw + 1 && k.inside, k);
   if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
   await q.tap('[data-ht="feather"]'); await q.waitForTimeout(250); t = await HQ('return g'); k = await bookCard(q); ok('phone: a tap wears the Feather cap, no ring', t.hat == 'feather' && k && k.kb == 0, {hat:t.hat, k});
   await q.tap('[data-bk="5"]'); await q.waitForTimeout(300); t = await HQ('return g'); ok('phone: a tap on Play starts Song 5', t.st == 'play' && t.book == 5, t);
   await q.waitForTimeout(700); if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
