// Games Polish, lap 4: Star Ranger (46a). Bronze, silver and gold medals read from the records already kept (highest wave `bw`, most bosses in one
// rush `rb`), the Medals page (a third tab), the Red Claw ship for beating Captain Pincer (read from `pk`), the card in a pause (H or the button),
// a ring where a rock stops a bubble. An old record file loads unchanged, nothing is paid, no record field is added, and a reload keeps it all.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.space, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('space')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=sr-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=sr-card]'); if (!c) return null; const k = c.querySelector('div'), r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=sr-ok]').getBoundingClientRect(); const wide = [...k.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > r.right + 1).length;
   const row = id => { const e = c.querySelector('[data-gp='+id+']'); return e ? e.dataset.medal + ':' + [...e.querySelectorAll('[data-tier]')].map(x => x.dataset.got).join('') + ':' + e.querySelectorAll('canvas').length : null; }, cl = c.querySelector('[data-sk=claw]'), go = c.querySelector('[data-gp=sr-rgo]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, wide, okVis:o.top >= 0 && o.bottom <= innerHeight, ascii:!/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(), tabH:[...c.querySelectorAll('[data-tab]')].map(e => Math.round(e.getBoundingClientRect().top)).join(), w:row('sr-wmed'), r2:row('sr-rmed'), claw:cl ? cl.dataset.open + ':' + cl.textContent : null, sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(), go:go ? (go.disabled ? 'off:' : 'on:') + go.textContent : null}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=sr-card]'));
 const snapOf = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['space'] || null)`);
 const recRaw = q => q.evaluate(() => localStorage.getItem('wl-space-rec'));
 const jump = async w => { await p.evaluate(w => window.Arcade._space.jump(w), w); return H('return g'); };
 let r, B, c2;
 ok('the game file is plain ASCII', !/[^\x00-\x7F]/.test(fs.readFileSync(__dirname + '/../games-space.js', 'utf8')));
 // ---- an old record file: medals from what is already kept, nothing rewritten ----
 const OLD = JSON.stringify({bs:9000, bw:7, bn:40, n:300, bk:2, wc:9, g:5, rb:3, rg:4, pk:1, sk:'ember'});
 await p.evaluate(s => localStorage.setItem('wl-space-rec', s), OLD);
 await open(p, app); B = await box(p); r = await H('return g');
 ok('an old record file loads unchanged and is not rewritten', (await recRaw(p)) === OLD && r.state == 'menu' && r.look == 'ember' && r.rec.bs == 9000, [await recRaw(p), r.look]);
 ok('silver in Star Ranger (wave 7) and silver in Boss Rush (3 bosses) from the old records', r.medW == 2 && r.medR == 2 && r.medLineW == 'Next: gold medal at wave 11' && r.medLineR == 'Next: gold medal for 6 bosses in one rush', [r.medW, r.medR, r.medLineW, r.medLineR]);
 ok('the Red Claw is open because Captain Pincer was beaten before, and the old ships are as they were', r.sks == 'plain1,sky1,ember1,star0,comet0,claw1', r.sks);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the card: three tabs, the Medals page ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); c2 = await card(p);
 ok('H: How to play, three tabs on one line, the page fits and lists the four score ships only', c2 && c2.tabs == '1,0,0' && new Set(c2.tabH.split(',')).size == 1 && c2.sks == 'plain1,sky1,ember1,star0' && c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii, c2 && [c2.tabs, c2.tabH, c2.sks, c2.sh, c2.ch, c2.wide]);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); r = await H('return g'); ok('Tab three times: the Medals tab', r.foc == 't2', r.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c2 = await card(p); r = await H('return g');
 ok('Enter: the Medals page, the ring stays on its tab', c2 && c2.tabs == '0,0,1' && r.helpPage == 2 && r.foc == 't2', [c2 && c2.tabs, r.foc]);
 ok('both rows: silver held, gold still a dashed place, three drawn medals each', c2.w == '2:110:3' && c2.r2 == '2:110:3' && /wave 3/.test(c2.txt) && /wave 11/.test(c2.txt) && /6 bosses/.test(c2.txt) && /Your highest wave: 7\. Next: gold medal at wave 11\./.test(c2.txt) && /Your best rush: 3 bosses\./.test(c2.txt), [c2.w, c2.r2, c2.txt]);
 ok('the Medals page fits, nothing sticks out, plain letters only', c2.sh <= c2.ch + 1 && c2.okVis && !c2.wide && c2.ascii && /no points and no tickets/.test(c2.txt), [c2.sh, c2.ch, c2.wide]);
 ok('the Red Claw button is open and named', c2.claw == '1:Red Claw', c2.claw);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-sk=claw]'); await p.waitForTimeout(250); r = await H('return g'); c2 = await card(p);
 ok('picking it: the look is the Red Claw, the card stays on the Medals page, only `sk` moved in the record file', r.look == 'claw' && c2 && c2.tabs == '0,0,1' && (await recRaw(p)) === OLD.replace("ember", "claw"), [r.look, await recRaw(p)]);
 await p.click('[data-tab="0"]'); await p.waitForTimeout(200); await p.click('[data-sk=ember]'); await p.waitForTimeout(200); await p.click('[data-tab="2"]'); await p.waitForTimeout(200); await p.click('[data-sk=claw]'); await p.waitForTimeout(200);
 r = await H('return g'); ok('an old ship can be picked back, and the Red Claw again', r.look == 'claw', r.look);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); c2 = await card(p); ok('the Boss Rush page is as before (the Comet Tail only) and fits', c2.sks == 'comet0,glow0' && c2.go == 'on:Play Boss Rush' && c2.sh <= c2.ch + 1 && !c2.wide, [c2.sks, c2.go, c2.sh, c2.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'space');
 // ---- the card in a pause ----
 const tk0 = await p.evaluate(app+'.P.tickets');
 await p.keyboard.press(' '); await p.waitForTimeout(900); r = await H('h.set({quiet:true, inv:99}); return h.gp()'); ok('Space starts wave 1 (no medal: wave 7 was reached before)', r.state == 'play' && r.wave == 1 && r.newMed == 0 && !/MEDAL/.test(r.ban + r.banQ.join()), [r.state, r.ban, r.banQ]);
 await p.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key:'h', bubbles:true, cancelable:true}))); ok('H still does nothing during a wave', !(await hasCard(p)));
 await p.keyboard.press('Enter'); await p.waitForTimeout(500); r = await H('return g'); ok('Enter pauses', r.paused && r.state == 'play');
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(250); c2 = await card(p); r = await H('return g');
 ok('H in a pause opens How to play, and the pause holds', c2 && c2.tabs == '1,0,0' && r.paused && r.state == 'play' && r.helpOpen, [c2 && c2.tabs, r.paused, r.state]);
 await p.click('[data-tab="1"]'); await p.waitForTimeout(200); c2 = await card(p); ok('in a game the Boss Rush button is shut and says why', c2.go == 'off:Finish this game first', c2.go);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); ok('Enter closes the card and does not fly on', !(await hasCard(p)) && r.paused && r.state == 'play' && r.wave == 1, [r.paused, r.state]);
 await p.mouse.click(...at(B, r.HBP.x + r.HBP.w/2, r.HBP.y + r.HBP.h/2)); await p.waitForTimeout(250); r = await H('return g'); ok('the How to play button on the pause screen opens the card too', (await hasCard(p)) && r.paused, r.paused);
 await p.click('[data-gp=sr-ok]'); await p.waitForTimeout(250); r = await H('return g'); ok('Got it: back on the pause screen', !(await hasCard(p)) && r.paused);
 await p.mouse.click(...at(B, 240, 480)); await p.waitForTimeout(100); r = await H('return g'); ok('a click anywhere else flies on with READY, as before', !r.paused && r.readyT > .3, [r.paused, r.readyT]); await p.waitForTimeout(800);
 // ---- a medal earned in play ----
 r = await jump(8); ok('wave 8: past the old best wave, still silver, no banner for a medal', r.rec.bw == 8 && r.medW == 2 && r.newMed == 0 && !/MEDAL/.test(r.ban + r.banQ.join()), [r.rec.bw, r.ban, r.banQ]);
 r = await jump(11); ok('wave 11: GOLD MEDAL, said once on a banner', r.rec.bw == 11 && r.medW == 3 && r.newMed == 3 && (r.ban + '|' + r.banQ.join('|')).split('GOLD MEDAL').length == 2, [r.rec.bw, r.medW, r.ban, r.banQ]);
 ok('no new record field and nothing paid for it', Object.keys(r.rec).sort().join() == Object.keys(JSON.parse(OLD)).sort().join() && (await p.evaluate(app+'.P.tickets')) == tk0 && r.score == 0, [Object.keys(r.rec), r.score]);
 await p.waitForTimeout(2700); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 r = await jump(12); ok('wave 12: no second banner', r.medW == 3 && (r.ban + '|' + r.banQ.join('|')).split('MEDAL').length <= 2, [r.ban, r.banQ]);
 // ---- a bubble on a rock ----
 r = await jump(13); await H('h.set({quiet:true, inv:99, x:240}); return 1'); r = await H('return g'); const rocks0 = r.rocks;
 await H('h.shot(90, 440, 1, 1); return 1'); await p.waitForFunction(() => window.Arcade._dbg.space.gp().rings > 0, null, {timeout:3000}).catch(() => {}); r = await H('return g');
 ok('a bubble stopped by a rock leaves a ring and chips the rock as any shot did', r.rings == 1 && r.rocks == rocks0 - 0 && r.ebul == 0, [r.rings, r.rocks, rocks0, r.ebul]);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(600); ok('the ring is gone after a third of a second', (await H('return g.rings')) == 0);
 await H('h.shot(90, 440, 1, 0); return 1'); await p.waitForTimeout(400); ok('a claw shot on a rock leaves no ring', (await H('return g.rings')) == 0 && (await H('return g.ebul')) == 0);
 await p.evaluate(() => { window.__lf = window.Arcade.lowFx; window.Arcade.lowFx = true; }); await H('h.shot(96, 440, 1, 1); return 1'); await p.waitForTimeout(250); r = await H('return g');
 ok('Animations off: the bubble is stopped, no ring', r.rings == 0 && r.ebul == 0, [r.rings, r.ebul]); await p.evaluate(() => { window.Arcade.lowFx = window.__lf; });
 // ---- the end screen, the save, a reload ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(900); let snap = JSON.parse(await snapOf());
 ok('a run is saved with the old fields only', snap && snap.v3 == 1 && snap.wave == 12 && Object.keys(snap).sort().join() == 'bossK,hits,kills,lives,lost,score,shots,v3,wave,wing', snap);
 await p.reload(); await p.waitForTimeout(5500); await open(p, app); await resume(p); await p.waitForTimeout(1000); B = await box(p); r = await H('return g');
 ok('after a reload: the saved run waits, gold is held, the Red Claw is still picked', r.state == 'menu' && r.saved && r.medW == 3 && r.medR == 2 && r.look == 'claw' && r.rec.bw == 13 && r.medLineW == 'Gold medal: wave 11 reached', [r.state, r.saved, r.medW, r.look, r.rec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('r'); await p.waitForTimeout(500); r = await H('h.set({quiet:true}); return h.gp()'); ok('continued on wave 13', r.state == 'play' && r.wave == 13, [r.state, r.wave]);
 await H(`h.set({quiet:true, lives:1, inv:0, shield:0, wing:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await p.waitForTimeout(1500); r = await H('return g');
 ok('the game ends as before (6 games now), no medal line for a medal earned before this game', r.state == 'over' && r.rec.g == 6 && r.newMed == 0, [r.state, r.rec.g, r.newMed]);
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 ok('no page errors on the computer', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- a new player on an emulated phone: a rush medal and the Red Claw earned in play ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await open(q, M.app); B = await box(q); r = await HM('return g');
 ok('phone, a new player: no medals, no record file, the Red Claw shut', r.medW == 0 && r.medR == 0 && (await recRaw(q)) === null && /claw0/.test(r.sks) && r.medLineW == 'Next: bronze medal at wave 3', [r.medW, r.sks, await recRaw(q)]);
 if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await HM('h.help(2); return 1'); await q.waitForTimeout(300); c2 = await card(q);
 ok('phone: the Medals page sits inside the screen and fits; all places dashed; the Red Claw says how', c2 && c2.tabs == '0,0,1' && c2.w == '0:000:3' && c2.r2 == '0:000:3' && c2.claw == '0:Beat Captain Pincer' && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.sh <= c2.ch + 1 && !c2.wide, c2 && [c2.w, c2.r2, c2.claw, c2.sh, c2.ch, c2.l, c2.r, c2.iw, c2.wide]);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-sk=claw]'); await q.waitForTimeout(200); r = await HM('return g'); ok('phone: a tap on the shut Red Claw does nothing', r.look == 'plain' && r.helpOpen, r.look);
 await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(300);
 const tkM = await q.evaluate(M.app+'.P.tickets');
 await HM('h.set({rec:{g:3}}); return 1'); await HM('return h.swap("r")'); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B, 240, 150)); await q.waitForTimeout(700); r = await HM('return g');
 ok('phone: a rush started', r.mode == 'r' && r.state == 'play' && r.rN == 1, [r.mode, r.state]);
 // pause by the round button, the card by the button on the pause screen
 await q.touchscreen.tap(...at(B, r.PB.x, r.PB.y)); await q.waitForTimeout(500); r = await HM('return g'); ok('phone: the round button pauses', r.paused);
 await q.touchscreen.tap(...at(B, r.HBP.x + r.HBP.w/2, r.HBP.y + r.HBP.h/2)); await q.waitForTimeout(300); c2 = await card(q); r = await HM('return g');
 ok('phone: How to play on the pause screen opens the Boss Rush page of a rush, its button shut', c2 && c2.tabs == '0,1,0' && r.paused && c2.go == 'off:Finish this rush first', c2 && [c2.tabs, c2.go]);
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 480)); await q.waitForTimeout(900); r = await HM('return g'); ok('phone: a tap flies on', !r.paused && r.state == 'play');
 const down = async () => { const bx = await HM('h.set({quiet:true, x:Math.round(g.boss.x), inv:9}); h.norocks(); return Math.round(g.boss.x)'); await q.evaluate(() => { window.Arcade._space.kill(); window.Arcade._space.hurtBoss(1); });
   const [x, y] = at(B, bx, 300); await q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=sr-wrap] canvas'); c.dispatchEvent(new PointerEvent('pointerdown', {clientX:x, clientY:y, pointerId:7, pointerType:'touch', bubbles:true})); }, [x, y]); await q.waitForTimeout(1300);
   const mid = await HM('return g'); await q.evaluate(([x, y]) => { const c = document.querySelector('[data-gp=sr-wrap] canvas'); c.dispatchEvent(new PointerEvent('pointerup', {clientX:x, clientY:y, pointerId:7, pointerType:'touch', bubbles:true})); }, [x, y]); await q.waitForTimeout(1700); return [mid, await HM('return g')]; };
 let mid; [mid, r] = await down();
 ok('phone: the first boss down earns BRONZE MEDAL at once, after the DEFEATED banner', r.rDown == 1 && mid.newMed == 1 && /SAUCER CHIEF DEFEATED!\|BRONZE MEDAL/.test(mid.ban + '|' + mid.banQ.join('|')) && r.rec.rb === undefined, [mid.newMed, mid.ban, mid.banQ, r.rec]);
 [mid, r] = await down(); ok('phone: the second boss down: no new medal banner', r.rDown == 2 && r.newMed == 1 && !/MEDAL/.test(mid.ban + mid.banQ.join()) && r.boss && r.boss.kind == 'crab', [r.rDown, mid.ban, mid.banQ, r.boss]);
 [mid, r] = await down(); ok('phone: Captain Pincer down: SILVER MEDAL and NEW SHIP: RED CLAW, put on', r.rDown == 3 && r.rec.pk == 1 && r.rec.sk == 'claw' && r.look == 'claw' && r.newSk == 'Red Claw' && r.newMed == 2 && /NEW SHIP: RED CLAW/.test(mid.ban + mid.banQ.join()) && /SILVER MEDAL/.test(mid.ban + mid.banQ.join()), [r.rec, r.look, mid.ban, mid.banQ]);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await HM(`h.set({quiet:true, lives:1, inv:0, shield:0, wing:0}); h.shot(g.ship.x, g.ship.y - 30); return 1`); await q.waitForTimeout(900); r = await HM('return g');
 ok('phone: the rush ends: best 3, silver, the fields are the old ones, nothing paid, no save', r.state == 'over' && r.rec.rb == 3 && r.medR == 2 && r.newMed == 2 && Object.keys(r.rec).filter(k => k != 'wm').sort().join() == 'g,pk,rb,rg,sk'   /* lap 6: `wm` counts rescued Wing Mates */ && (await q.evaluate(M.app+'.P.tickets')) == tkM && (await q.evaluate(`JSON.stringify((${M.app}.P.saves||{})['space'] || null)`)) == 'null', [r.state, r.rec, r.medR]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.reload(); await q.waitForTimeout(5500); await open(q, M.app); await resume(q); await q.waitForTimeout(800); r = await HM('return g');
 ok('phone: after a reload the silver, the count and the Red Claw are kept', r.medR == 2 && r.rec.pk == 1 && r.look == 'claw' && r.rec.rb == 3, [r.medR, r.rec, r.look]);
 // an unreadable record file is left alone
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500); await q.evaluate(() => localStorage.setItem('wl-space-rec', '{not a record'));
 await open(q, M.app); await q.waitForTimeout(300); r = await HM('return g'); await HM('h.help(2); return 1'); await q.waitForTimeout(200); await q.tap('[data-gp=sr-ok]'); await q.waitForTimeout(200);
 await q.evaluate(M.app+'.closeAll()'); await q.waitForTimeout(500);
 ok('phone: a record file that cannot be read shows no medals and is left exactly as it was', r.recBad && r.medW == 0 && r.medR == 0 && (await recRaw(q)) === '{not a record', [r.recBad, await recRaw(q)]);
 ok('phone: no page errors', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
