// Games Polish, lap 5: Carnival Toss (46s). Medals read from old records (nothing rewritten, nothing announced), the Medals page and its two foot buttons,
// the Festival awning (shut, opened, switched, put up in play), B pauses and goes on, G / the Give up pill in the side games only, the save, a reload,
// a record file that cannot be read, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0, n = 0; const ok = (nm, c, x) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + nm + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1200))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.skee, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('skeeball')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/420, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h}), mid = (B, r) => at(B, r.x + r.w/2, r.y + r.h/2);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sk-ok]').getBoundingClientRect(), f = c.querySelector('[data-gp=sk-fest]'), pt = c.querySelector('[data-gp=sk-mpts]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, bt:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight && o.left >= 0 && o.right <= innerWidth,
   md:[...c.querySelectorAll('[data-md]')].map(e => e.dataset.md + e.dataset.m + ':' + [...e.querySelectorAll('[data-tier]')].map(t => t.dataset.got).join('')).join(','), pts:pt ? pt.dataset.pts : null, fest:f ? f.dataset.open + f.dataset.on + (f.dataset.live || '0') : null,
   tomed:!!c.querySelector('[data-gp=sk-tomed]'), tohelp:!!c.querySelector('[data-gp=sk-tohelp]'), bad:!!c.querySelector('[data-gp=sk-mbad]'), live:c.querySelectorAll('button[data-live="1"]').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sk-card]'));
 const settle = async (q, HH) => { let r; for (let i = 0; i < 70; i++) { await q.waitForTimeout(80); r = await HH('return g'); if (r.phase != 'roll') break; } return r; };
 const rollRing = async (q, HH, pts) => { const sent = await HH(`const a = h.aimRing(${pts}); return a ? h.roll(a.pw, a.a) : 'none'`); const r = await settle(q, HH); r.sent = sent; return r; };
 const rollLight = async (q, HH, i) => { await HH('h.set({frz:true}); return 1'); await HH(`const l = h.light(${i}), a = h.aimFor(l.x, l.y); return h.roll(a.pw, a.a)`); return settle(q, HH); };
 const raw = q => q.evaluate(() => localStorage.getItem('wl-skee-rec'));
 const tix = () => p.evaluate(app+'.P.tickets');
 const OLD = JSON.stringify({bs:520, bh:2, n:90, g:10, h:5, ls:6, mb:210, mh:20, mg:3, mn:36, kb:7, kh:20, kg:3, kn:36, km:2, sk:'stripe', tb:320, tg:2, tn:30});
 await p.evaluate(s => localStorage.setItem('wl-skee-rec', s), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 // ---- an old record file ----
 ok('an old record file loads as it was: nothing is rewritten, nothing is announced', (await raw(p)) === OLD && r.bans.join('') == '' && !r.newMd && !r.festNew && r.rec.aw === undefined, [await raw(p), r.bans]);
 ok('its medals are read from the old records: 2, 2, 2, 2, 1 = 9 points', r.md.join('') == '22221' && r.mpts == 9 && r.MDS.length == 5 && r.FEST_NEED == 6, [r.md, r.mpts]);
 ok('the awning is open but nobody hung it up', r.festOpen && !r.festOn, [r.festOpen, r.festOn]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); r = await card(p);
 ok('page 1 still fits and has a Medals button beside Got it', r && r.sh <= r.ch + 1 && r.okVis && r.tomed && !r.tohelp && /In a game B pauses/.test(r.txt), r && [r.sh, r.ch, r.tomed]);
 for (const pg of [1, 2, 3]) { await p.click('[data-gp=sk-tab'+pg+']'); await p.waitForTimeout(200); r = await card(p); ok('page '+(pg + 1)+' still fits with the Medals button', r && r.sh <= r.ch + 1 && r.okVis && r.tomed, r && [r.sh, r.ch]); }
 await p.click('[data-gp=sk-tomed]'); await p.waitForTimeout(250); r = await card(p);
 ok('Medals opens its page: five rows with the right tiers lit, 9 points', r && r.md == 's2:110,h2:110,m2:110,k2:110,t1:100' && r.pts == '9' && (await H('return g.helpPage')) == 4, r && [r.md, r.pts]);
 ok('the page fits, says what medals are, has a way back, no emoji', r && r.sh <= r.ch + 1 && r.okVis && r.tohelp && !r.tomed && !r.bad && /never taken away/.test(r.txt) && /High Roller/.test(r.txt) && /Bell Beater/.test(r.txt) && !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(r.txt), r);
 ok('the awning button is open and off', r && r.fest == '101', r && r.fest);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=sk-fest]'); await p.waitForTimeout(250); r = await card(p); let g = await H('return g');
 ok('a click hangs the Festival awning up and writes one new field', r && r.fest == '111' && g.festOn && g.rec.aw === 1 && JSON.parse(await raw(p)).aw === 1 && JSON.parse(await raw(p)).bs === 520, [r && r.fest, g.rec]);
 // Tab ring on the Medals page
 const seen = []; for (let i = 0; i < r.live + 1; i++) { await p.keyboard.press('Tab'); seen.push(await H('return g.foc')); }
 ok('Tab walks the Medals page in a ring: four tabs, the awning, How to play, Got it', r.live == 7 && seen[0] == 'sk-tab0*' && seen[7] == 'sk-tab0*' && seen.includes('sk-fest*') && seen.includes('sk-tohelp*') && seen.includes('sk-ok*') && new Set(seen.slice(0, 7)).size == 7, seen);
 for (let i = 0; i < 4; i++) await p.keyboard.press('Tab'); ok('Tab reaches the awning', (await H('return g.foc')) == 'sk-fest*', await H('return g.foc'));
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p); g = await H('return g');
 ok('Enter takes it down again (0, never deleted) and the ring stays on it', r && r.fest == '101' && !g.festOn && g.rec.aw === 0 && g.foc == 'sk-fest*', [r && r.fest, g.rec.aw, g.foc]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); g = await H('return g'); ok('and up again', g.festOn && g.rec.aw === 1, g.rec);
 await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await card(p);
 ok('How to play goes back to page 1 with the ring on Medals', r && r.tomed && (await H('return g.helpPage')) == 0 && (await H('return g.foc')) == 'sk-tomed*', await H('return g.foc'));
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card, the game stays open', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // ---- B in Carnival Toss ----
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts a game', r.st == 'play' && r.phase == 'aim' && r.mode == 'c', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('b'); await p.waitForTimeout(120); r = await H('return g'); ok('B pauses the game', r.paused && r.st == 'play' && r.phase == 'aim', r);
 const a0 = r.ang; await p.keyboard.press('b'); await p.waitForTimeout(60); r = await H('return g'); ok('a second B inside the guard does not go on', r.paused);
 await p.waitForTimeout(450); r = await H('return g'); ok('nothing moved while paused', r.paused && r.ang == a0, [a0, r.ang]);
 await p.keyboard.press('g'); await p.waitForTimeout(120); r = await H('return g'); ok('G does nothing in Carnival Toss: its balls and score cannot be given up', r.paused && r.st == 'play' && !r.gave && (await H('return h.giveUp()')) === false, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.mouse.click(...mid(B, r.GB)); await p.waitForTimeout(150); r = await H('return g'); ok('a click where the Give up pill would be only goes on, and locks nothing', !r.paused && r.st == 'play' && r.phase == 'aim' && !r.gave, r);
 await p.keyboard.press('B'); await p.waitForTimeout(450); await p.keyboard.press('B'); await p.waitForTimeout(120); r = await H('return g'); ok('B (capital too) pauses and goes on, the aim is not locked', !r.paused && r.phase == 'aim', r);
 // ---- a medal earned in play ----
 const t0 = await tix();
 await H('h.set({balls:1, score:650}); return 1'); r = await rollRing(p, H, 100); const bansNow = r.bans.slice(); await p.waitForTimeout(900); r = await H('return g');
 ok('a best of 750 brings GOLD MEDAL: HIGH ROLLER, said once, with the other banners still queued', bansNow.filter(s => s == 'GOLD MEDAL: HIGH ROLLER').length == 1 && bansNow.includes('NEW BEST SCORE') && bansNow.includes('NEW BALL: GOLD STAR') && r.newMd == 3 && r.newMdN == 'High Roller', bansNow);
 ok('the game ended as always: 750 points, the record, tickets paid', r.st == 'over' && r.score == 750 && r.rec.bs == 750 && r.md.join('') == '32221' && r.mpts == 10 && (await tix()) > t0 && !r.festNew, [r.st, r.score, r.md, await tix(), t0]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.click('[data-gp=sk-tomed]'); await p.waitForTimeout(200); r = await card(p);
 ok('the Medals page shows the gold', r && /^s3:111/.test(r.md) && r.pts == '10', r && r.md); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // ---- give up in a side game ----
 await p.keyboard.press('l'); await p.waitForTimeout(250); r = await H('return g'); ok('L starts Moving Lights and the medal note is gone', r.mode == 'm' && r.st == 'play' && !r.newMd && !r.gave, r);
 r = await rollLight(p, H, 0); ok('a ball in the 20 light', r.mScore == 20 && r.mBalls == 11, [r.mScore, r.mBalls]);
 const mg0 = r.rec.mg, mb0 = r.rec.mb, t1 = await tix();
 await p.keyboard.press('b'); await p.waitForTimeout(60); await p.keyboard.press('g'); await p.waitForTimeout(60); r = await H('return g'); ok('B pauses Moving Lights; G inside the guard does nothing', r.paused && r.st == 'play' && !r.gave, r);
 await p.waitForTimeout(450); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press('g'); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');   /* 49j: Give up asks twice */
 ok('G gives the game up: over, not counted as a finished game, no record lowered, nothing paid', r.st == 'over' && r.gave && !r.paused && r.mode == 'm' && r.rec.mg === mg0 && r.rec.mb === mb0 && (await tix()) === t1 && (await H('return h.snapNow()')) === null, [r.st, r.gave, r.rec, await tix(), t1]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space inside the 0.7 s wait starts nothing', r.st == 'over', r.st);
 await p.waitForTimeout(700); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('then Space starts a fresh Moving Lights game', r.st == 'play' && r.mode == 'm' && !r.gave && r.mBalls == 12 && r.mScore == 0, r);
 await H('h.pause(); h.set({padT:0}); return 1'); await p.waitForTimeout(100); await p.mouse.click(...mid(B, r.GB)); await p.waitForTimeout(80); await p.mouse.click(...mid(B, r.GB)); await p.waitForTimeout(150); r = await H('return g');
 ok('the Give up pill on the pause screen does the same', r.st == 'over' && r.gave && r.rec.mg === mg0, r);
 await p.waitForTimeout(800); await p.keyboard.press('l'); await p.waitForTimeout(200); r = await H('return g'); ok('L goes back to the rings', r.mode == 'c' && r.st == 'ready' && !r.gave, r);
 // Ring Caller and Beat the Bell
 await p.keyboard.press('c'); await p.waitForTimeout(250); await H('h.pause(); h.set({padT:0}); return 1'); await p.keyboard.press('g'); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g');
 ok('G gives up a Ring Caller game (games finished stays 3)', r.mode == 'k' && r.st == 'over' && r.gave && r.rec.kg === 3, r);
 await p.waitForTimeout(800); await H('h.back(); return 1'); await p.keyboard.press('b'); await p.waitForTimeout(250); r = await H('return g'); ok('B on the start screen still starts Beat the Bell', r.mode == 't' && r.st == 'play' && !r.paused, r);
 await p.keyboard.press('b'); await p.waitForTimeout(60); const tl = (await H('return g')).tLeft; await p.waitForTimeout(450); r = await H('return g'); ok('and B inside it pauses the clock', r.paused && r.tLeft == tl, [tl, r.tLeft]);
 await p.keyboard.press('g'); await p.waitForTimeout(80); await p.keyboard.press('g'); await p.waitForTimeout(150); r = await H('return g'); ok('G gives up a Beat the Bell game (games finished stays 2)', r.st == 'over' && r.gave && r.rec.tg === 2 && r.rec.tb === 320, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.waitForTimeout(800); await H('h.back(); return 1');
 // ---- the save and a reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await rollRing(p, H, 50); const snap = await H('return h.snapNow()');
 ok('the snapshot still has its eight fields', snap && Object.keys(snap).sort().join(',') == 'balls,gut,hund,marks,rolled,score,strk,v' && snap.score == 50, snap);
 await p.waitForTimeout(400); const before = await raw(p);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1200); B = await box(p); r = await H('return g');
 ok('after a reload: the saved game, the medals and the awning are back, nothing is announced', r.st == 'ready' && r.skip && r.score == 50 && r.md.join('') == '32221' && r.festOn && r.rec.aw === 1 && r.bans.join('') == '' && !r.newMd, [r.st, r.skip, r.score, r.md, r.festOn, r.bans]);
 ok('the record file was not changed by the reload', (await raw(p)) === before, [before, await raw(p)]);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs);
 await b.close();
 // ---- the phone: a record file that cannot be read, then the awning earned in play ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await q.evaluate(() => localStorage.setItem('wl-skee-rec', '[1,2'));
 await open(q, M.app); let r2 = await HM('return g');
 ok('phone: a record file that cannot be read gives no medals and no awning', r2.recBad && r2.md.join('') == '00000' && !r2.festOn && r2.touch, [r2.recBad, r2.md]);
 await HM('h.medCard(); return 1'); await q.waitForTimeout(250); let c2 = await card(q);
 ok('phone: the Medals page says so, fits the screen, and the awning is shut', c2 && c2.bad && c2.fest == '000' && c2.sh <= c2.ch + 1 && c2.okVis && c2.l >= 0 && c2.r <= c2.iw + 1, c2);
 if (shot) await q.screenshot({path:shot.replace('.png','-p1.png')});
 await q.tap('[data-gp=sk-fest]'); await q.waitForTimeout(200); ok('phone: a tap on the shut awning does nothing, and the unreadable file is still there', (await card(q)).fest == '000' && (await raw(q)) === '[1,2');
 await q.tap('[data-gp=sk-ok]'); await q.waitForTimeout(200);
 // 5 points and no awning field: one more medal in Moving Lights puts it up
 await q.evaluate(() => localStorage.setItem('wl-skee-rec', JSON.stringify({bs:520, bh:2, mb:80, mg:1, km:1, kg:1})));
 await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(600); let B2 = await box(q); r2 = await HM('return g');
 ok('phone: 5 points, the awning is shut', r2.mpts == 5 && !r2.festOpen && !r2.festOn && r2.md.join('') == '22010', [r2.md, r2.mpts]);
 await HM('h.lights(); return 1'); await q.waitForTimeout(200); r2 = await rollLight(q, HM, 0); r2 = await rollLight(q, HM, 0);
 ok('phone: two balls in the 20 light: 40 points, no medal yet', r2.mScore == 40 && r2.mpts == 5 && !r2.festOn && r2.bans.join('') == '', [r2.mScore, r2.bans]);
 r2 = await rollLight(q, HM, 1); r2 = await rollLight(q, HM, 1);
 ok('phone: (20 + 20 + 50 + 50) the medal, the point and the awning arrive together', r2.mScore == 140 && r2.md.join('') == '22110' && r2.mpts == 6 && r2.festOn && r2.festNew && r2.rec.aw === 1 && r2.bans.filter(s => s == 'BRONZE MEDAL: LIGHT CHASER').length == 1 && r2.bans.filter(s => s == 'NEW: FESTIVAL AWNING').length == 1, [r2.mScore, r2.md, r2.bans, r2.rec]);
 await q.waitForTimeout(400); if (shot) await q.screenshot({path:shot.replace('.png','-p2.png')});
 // the pause screen and its pill by touch
 await q.touchscreen.tap(...at(B2, r2.PAUSE_AT.x, r2.PAUSE_AT.y)); await q.waitForTimeout(500); r2 = await HM('return g'); ok('phone: the round button pauses', r2.paused);
 if (shot) await q.screenshot({path:shot.replace('.png','-p3.png')});
 await q.touchscreen.tap(...mid(B2, r2.GB)); await q.waitForTimeout(120); await q.touchscreen.tap(...mid(B2, r2.GB)); await q.waitForTimeout(200); r2 = await HM('return g');
 ok('phone: a tap on Give up ends the game; the medal stays', r2.st == 'over' && r2.gave && r2.md.join('') == '22110' && r2.rec.mb == 140 && r2.rec.mg === 1, r2);
 if (shot) await q.screenshot({path:shot.replace('.png','-p4.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs);
 await M.b.close();
 console.log(fails ? fails + ' FAILED of ' + n : 'all ' + n + ' passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
