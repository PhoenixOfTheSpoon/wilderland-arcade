// Games Polish, lap 6: Star Ranger. A Medals button on every start, saved-run and end screen, End this game on a paused Star Ranger game (asks twice,
// ends like the last ship lost), the ship leans into its turns, the Scout Pod wing mate for 5 rescued Wing Mates (records `wm` and `wl`).
// An old record file loads unchanged, the saved run keeps its old fields, and a reload keeps it all.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.space, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('space')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], mid = (B, R) => at(B, R.x + R.w/2, R.y + R.h/2), clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sr-card]'); if (!c) return null; const k = c.querySelector('div'), r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sr-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length;
   const pd = c.querySelector('[data-gp=sr-pod]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), pod:pd ? pd.dataset.open + pd.dataset.on + ':' + pd.textContent : null, podPic:pd ? pd.querySelectorAll('canvas').length : 0}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sr-card]'));
 const recRaw = q => q.evaluate(() => localStorage.getItem('wl-space-rec'));
 const snapOf = async (q, a) => JSON.parse(await q.evaluate(`JSON.stringify((${a}.P.saves||{})['space'] || null)`));
 let r, B, c2;
 ok('the game file is plain ASCII', !/[^\x00-\x7F]/.test(fs.readFileSync(__dirname + '/../games-space.js', 'utf8')));
 // ---- an old record file ----
 const OLD = JSON.stringify({bs:9000, bw:7, bn:40, n:300, bk:2, wc:9, g:5, rb:3, rg:4, pk:1, sk:'ember'});
 await p.evaluate(s => localStorage.setItem('wl-space-rec', s), OLD);
 await open(p, app); B = await box(p); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten; no pod yet', (await recRaw(p)) === OLD && r.state == 'menu' && r.look == 'ember' && r.podOpen === false && r.podOn === false && r.wm == 0 && r.POD_NEED == 5, [await recRaw(p), r.podOpen, r.wm]);
 ok('the Medals button sits under How to play and inside the board', r.XB.y >= r.HB.y + r.HB.h && r.XB.y + r.XB.h < 560 && r.XB.x >= 0 && r.XB.x + r.XB.w <= 480, [r.XB, r.HB]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the Medals button on the start screen ----
 await p.mouse.click(...mid(B, r.XB)); await p.waitForTimeout(300); c2 = await card(p); r = await H('return g');
 ok('a click on Medals opens the Medals page and starts no game', c2 && c2.tabs == '0,0,1' && r.state == 'menu' && r.helpPage == 2, [c2 && c2.tabs, r.state]);
 ok('the page has the wing mate row: the shut pod with its picture says 0 of 5; it fits, nothing sticks out', c2.pod == '00:0 of 5 rescued' && c2.podPic == 1 && /Catch 5 Wing Mate capsules/.test(c2.txt) && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, [c2.pod, c2.sh, c2.ch, c2.wide, c2.okVis]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-gp=sr-pod]', {force:true}); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut pod does nothing', r.podOn === false && (await recRaw(p)) === OLD, r.rec);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'space');
 // ---- the ship leans ----
 await p.mouse.click(...at(B, 240, 150)); await p.waitForTimeout(700); r = await H('h.set({quiet:true, inv:99, x:240}); return h.gp()');
 ok('a click on the empty sky still starts a game', r.state == 'play' && r.wave == 1 && r.mode == 'c', [r.state, r.wave]);
 await p.keyboard.down('ArrowRight'); await p.waitForTimeout(350); r = await H('return g'); ok('steering right leans the ship right', r.lean > .1 && r.lean <= .2001, r.lean);
 await p.keyboard.up('ArrowRight'); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(350); r = await H('return g'); ok('steering left leans it left', r.lean < -.1, r.lean);
 await p.keyboard.up('ArrowLeft'); await p.waitForTimeout(600); r = await H('return g'); ok('let go: it stands straight again', Math.abs(r.lean) < .02, r.lean);
 await H('h.set({x:458}); return 1'); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(500); r = await H('return g'); await p.keyboard.up('ArrowRight'); ok('pushed against the edge of the sky it does not lean', Math.abs(r.lean) < .02 && r.ship.x == 458, [r.lean, r.ship.x]);
 // ---- the Scout Pod ----
 const tk0 = await p.evaluate(app+'.P.tickets');
 await H('h.set({x:240}); for (let i = 0; i < 4; i++) h.grant("rescue"); return 1'); r = await H('return g');
 ok('four Wing Mates rescued: counted, a wing mate flies, no pod yet', r.wm == 4 && r.wing === true && r.podOpen === false && r.podNew === false, [r.wm, r.wing, r.podOpen]);
 await H('h.grant("rescue"); return 1'); r = await H('return g');
 ok('the fifth brings the Scout Pod: on at once, with a banner', r.wm == 5 && r.podOpen && r.podOn && r.podNew && /NEW WING MATE: SCOUT POD/.test(r.ban + r.banQ.join()), [r.wm, r.podOpen, r.podOn, r.ban, r.banQ]);
 ok('the record file gained `wm` only', Object.keys(r.rec).sort().join() == Object.keys(JSON.parse(OLD)).concat('wm').sort().join() && r.rec.bs == 9000 && r.rec.bw == 7 && r.rec.sk == 'ember', r.rec);
 if (shot) { await H('h.set({hold:true}); return 1'); await p.waitForTimeout(150); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); await H('h.set({hold:false}); return 1'); }
 await H('h.set({inv:0, shield:0}); h.shot(g.ship.x + g.wOff, g.ship.y - 24); return 1'); await p.waitForTimeout(500); r = await H('h.set({inv:99}); return h.gp()');
 ok('the pod is hit where it flies, like any wing mate: it is lost, no ship is', r.wing === false && r.lives >= 3 && r.lost == 0, [r.wing, r.lives, r.lost]);
 // ---- End this game ----
 await H('h.set({score:1234}); return 1'); const lives0 = (await H('return g')).lives;
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g'); ok('Enter pauses Star Ranger', r.paused && r.mode == 'c');
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('l'); await p.waitForTimeout(200); r = await H('return g'); ok('L asks first: still paused, the game is still on', r.paused && r.state == 'play' && r.sureT > 0 && r.rec.g == 5, [r.paused, r.state, r.sureT]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(3200); r = await H('return g'); ok('after three seconds the question is gone', r.paused && !(r.sureT > 0));
 await p.mouse.click(...at(B, 240, 560)); await p.waitForTimeout(150); r = await H('return g'); ok('a click anywhere else flies on as before', !r.paused && r.readyT > .3 && r.state == 'play', [r.paused, r.readyT]); await p.waitForTimeout(800);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g');
 await p.mouse.click(...mid(B, r.LB)); await p.waitForTimeout(200); r = await H('return g'); ok('the End this game button asks first too', r.paused && r.sureT > 0 && r.state == 'play' && r.lives == lives0, [r.paused, r.sureT]);
 await p.mouse.click(...mid(B, r.LB)); await p.waitForTimeout(300); r = await H('return g'); const exp = Math.round(r.score * (1 + Math.min(.5, (r.shots ? r.hits/r.shots : 0)*.5)));
 ok('pressed again: the game ends like a lost one (the old score line, counted as a finished game, no ship taken, no save)', r.state == 'over' && !r.paused && r.left && r.fin == exp && r.score >= 1234 && r.rec.g == 6 && r.lives == lives0 && (await snapOf(p, app)) === null, [r.state, r.left, r.fin, exp, r.rec.g]);
 ok('tickets are never lower for it', (await p.evaluate(app+'.P.tickets')) >= tk0);
 await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // ---- the Medals button on the end screen, the switch ----
 await p.waitForTimeout(600); await p.mouse.click(...mid(B, r.XB)); await p.waitForTimeout(300); c2 = await card(p); r = await H('return g');
 ok('the end screen has the Medals button too; the pod is open and on; the page fits', c2 && c2.tabs == '0,0,1' && r.state == 'over' && c2.pod == '11:Scout Pod: on' && c2.sh <= c2.ch + 1 && !c2.wide, [c2 && c2.tabs, c2 && c2.pod, r.state]);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.click('[data-gp=sr-pod]'); await p.waitForTimeout(250); c2 = await card(p); r = await H('return g'); ok('a click switches the pod off (wl 0), the page stays', r.podOn === false && r.podOpen && r.rec.wl === 0 && c2.pod == '10:Scout Pod: off' && r.helpPage == 2, [r.podOn, r.rec.wl, c2.pod]);
 { let f = ''; for (let i = 0; i < 12 && f != 'sr-pod'; i++) { await p.keyboard.press('Tab'); f = (await H('return g')).foc; } await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); ok('Tab reaches the pod and Enter switches it on again (wl 1)', f == 'sr-pod' && r.podOn === true && r.rec.wl === 1 && r.foc == 'sr-pod', [f, r.podOn, r.rec.wl, r.foc]); }
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 // ---- a game lost the old way is not "ended" ----
 await p.keyboard.press(' '); await p.waitForTimeout(700); r = await H('h.set({quiet:true, lives:1, inv:0, shield:0, wing:0}); h.shot(g.ship.x, g.ship.y - 30); return h.gp()'); ok('Space starts the next game: the pod news is cleared', r.state == 'play' && r.wave == 1 && !r.left && !r.podNew, [r.state, r.left, r.podNew]);
 await p.waitForTimeout(1700); r = await H('return g'); ok('a game lost the old way is GAME OVER (not ended)', r.state == 'over' && !r.left && r.rec.g == 7, [r.state, r.left, r.rec.g]);
 // ---- the save and a reload ----
 await p.keyboard.press(' '); await p.waitForTimeout(700); await H('h.set({quiet:true, inv:99}); h.grant("rescue"); return 1'); await p.waitForTimeout(200);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); let snap = await snapOf(p, app);
 ok('a run is saved with the old fields only', snap && snap.v3 == 1 && snap.wing === true && Object.keys(snap).sort().join() == 'bossK,hits,kills,lives,lost,score,shots,v3,wave,wing', snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload: the saved run waits, the count and the switch are kept', r.state == 'menu' && r.saved && r.rec.wm == 6 && r.rec.wl === 1 && r.podOn && r.rec.g == 7 && r.rec.bs == 9000, [r.state, r.saved, r.rec]);
 ok('the saved-run screen has the Medals button under New game', r.XB.y >= r.NB.y + r.NB.h && r.XB.y + r.XB.h < 560, [r.XB, r.NB]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.mouse.click(...mid(B, r.XB)); await p.waitForTimeout(300); c2 = await card(p); r = await H('return g'); ok('Medals opens there and the saved run is not touched', c2 && c2.tabs == '0,0,1' && r.saved && r.state == 'menu', [c2 && c2.tabs, r.saved]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('r'); await p.waitForTimeout(600); r = await H('return g'); ok('the saved run goes on with its wing mate, as the pod', r.state == 'play' && r.wave == 1 && r.wing === true && r.podOn, [r.state, r.wave, r.wing]);
 ok('no page errors on the computer', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- an emulated phone ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone, a new player: no record file, no pod', (await recRaw(q)) === null && r.podOpen === false && r.isTouch, [await recRaw(q), r.podOpen]);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.touchscreen.tap(...mid(B, r.XB)); await q.waitForTimeout(400); c2 = await card(q);
 ok('phone: a tap on Medals opens the page; it sits inside the screen and fits', c2 && c2.tabs == '0,0,1' && c2.pod == '00:0 of 5 rescued' && /Tap it to switch/.test(c2.txt) && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.sh <= c2.ch + 1 && !c2.wide, c2 && [c2.tabs, c2.pod, c2.sh, c2.ch, c2.l, c2.r, c2.iw, c2.wide]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(300);
 await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(700); r = await HM('h.set({quiet:true, inv:99}); return h.gp()'); ok('phone: a tap on the sky starts a game', r.state == 'play' && r.mode == 'c', [r.state]);
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the round button pauses', r.paused);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.touchscreen.tap(...mid(B, r.LB)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: a tap on End this game asks first', r.paused && r.sureT > 0 && r.state == 'play', [r.paused, r.sureT]);
 await q.touchscreen.tap(...mid(B, r.LB)); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a second tap ends it; the game is counted', r.state == 'over' && r.left && r.rec.g == 1 && !r.paused, [r.state, r.left, r.rec]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.waitForTimeout(800); await q.touchscreen.tap(...mid(B, r.XB)); await q.waitForTimeout(400); c2 = await card(q); ok('phone: Medals on the end screen', c2 && c2.tabs == '0,0,1', c2 && c2.tabs); await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(300);
 await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(800); r = await HM('return g'); ok('phone: after a reload the count is kept and nothing waits', r.rec.g == 1 && !r.saved, r.rec);
 // an unreadable record file is left alone
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500); await q.evaluate(() => localStorage.setItem('wl-space-rec', '{not a record'));
 await open(q, M.app); await q.waitForTimeout(300); await HM('h.help(2); return 1'); await q.waitForTimeout(200); await q.tap('[data-gp=sr-pod]', {force:true}).catch(() => {}); await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(700); await HM('h.grant("rescue"); return 1'); r = await HM('return g'); await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500);
 ok('phone: a record file that cannot be read is left exactly as it was', r.recBad && (await recRaw(q)) === '{not a record', [r.recBad, await recRaw(q)]);
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
