// Games Polish, lap 1: Whack-a-Gopher (40n). Drawn gophers and field, How to play card, records and mallets, feel, the old rules, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.whack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('whack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=wk-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=wk-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join('|'), mals:[...c.querySelectorAll('[data-mal]')].map(e => e.dataset.mal + e.dataset.open + e.dataset.on).join(), pics:[...c.querySelectorAll('[data-pic]')].filter(e => e.querySelector('svg')).length}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=wk-card]'));
 const saved = q => q.evaluate(`JSON.stringify((${app}.P.saves||{})['whack'])`);
 const hole = (q, i) => q.evaluate(i => { const r = document.querySelector('[data-hole="' + i + '"]').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, i);
 const calm = 'h.set({spawnT:1e9, tankT:1e9});';
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('whack'"), src.indexOf('\n}});\n', src.indexOf("A.register('whack'")));
 ok('no emoji or symbol characters in the Whack-a-Gopher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 await quiet(p); await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, the Wood mallet', !r.run && r.scr && /WHACK-A-GOPHER/.test(r.scrTxt) && /Q, W and E/.test(r.scrTxt) && !r.rec.g && r.mal == 'wood' && !r.recBad && !r.pend, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 r = await p.evaluate(() => { const x = document.querySelector('[data-gp=wk-b1]'); x.click(); return {t:x.textContent, l:x.dataset.locked}; }); await W(200);
 ok('Rush is locked until level 3 and a click on it starts nothing', r.t == 'Rush: reach level 3' && r.l == '1' && !(await H('return g.run')) && !(await H('return g.rushOpen')), r);
 await p.click('[data-gp=wk-b2]'); await W(250); r = await card(p);
 ok('How to play opens the card: rules, ten pictures, records, mallets, no emoji', r && /How to play/.test(r.txt) && /Bomb: do NOT bonk/.test(r.txt) && /Every 15 earn a power/.test(r.txt) && /Shield blocks the next 3/.test(r.txt) && /Rush \(opens at level 3\): 60 seconds/.test(r.txt) && /pays no tickets/.test(r.txt) && r.pics == 10 && r.recs == '0|0|0|0|0|0' && r.mals == 'wood11,pine00,gold00,carrot00,party00' && !r.emoji, r);
 ok('the whole card fits without scrolling', r && r.sh <= r.ch + 1 && r.okVis, r && {sh:r.sh, ch:r.ch});
 ok('opening the card did not start a game', !(await H('return g.run')));
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-mal=gold]', {force:true}); await W(150);
 ok('a locked mallet cannot be picked', (await H('return g.mal')) == 'wood');
 await p.keyboard.press(' '); await W(250);
 ok('Space under the card: the card closes, no game starts', !(await hasCard(p)) && !(await H('return g.run')));
 await H('h.help(); return 1'); await W(150); await p.keyboard.press('Escape'); await W(300);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(() => !!document.querySelector('[data-gp=wk-wrap]'))) && !(await H('return g.run')));
 // start
 await p.keyboard.press('Enter'); await W(200); await H(calm + 'return 1'); r = await H('return g');
 ok('Enter starts the game: level 1, 5 lives, one of each power', r.run && !r.scr && r.st.level == 1 && r.st.lives == 5 && r.st.score == 0 && r.st.charges.quake == 1 && r.st.charges.freeze == 1 && r.st.charges.shield == 1, r.st);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 await W(900); await H('g.holes.forEach((x, i) => { if (x.up) h.hit(i); }); h.set({combo:0}); return 1'); await W(400); const base = (await H('return g.st')).score, w0 = (await H('return g.st')).whacks;
 // a normal gopher by a real click
 await H('h.show(4, "normal"); return 1'); await W(200);
 r = await p.evaluate(() => { const c = document.querySelector('[data-hole="4"]'); const m = c.querySelector('.wk-g'); const cr = c.getBoundingClientRect(), mr = m.getBoundingClientRect(); return {svg:!!m.querySelector('svg'), eyes:!!m.querySelector('.wk-eyes'), top:mr.top - cr.top, ch:cr.height}; });
 ok('a gopher that is up is a drawn picture standing in its hole', r.svg && r.eyes && r.top < 12, r);
 await p.mouse.click(...(await hole(p, 4))); await W(60); r = await H('return g');
 ok('a click bonks it: +10, combo 1, a mallet swing and stars', r.st.score == base + 10 && r.st.combo == 1 && r.st.whacks == w0 + 1 && !r.holes[4].up && r.pops.includes('+10') && r.fx.mallets >= 1 && r.fx.stars >= 3, {st:r.st, fx:r.fx, pops:r.pops});
 // every kind is drawn
 await H('["normal","gold","bomb","helmet","speedy","heart","ice","thief","king"].forEach((t, i) => h.show(i, t)); return 1'); await W(300);
 r = await p.evaluate(() => [...document.querySelectorAll('[data-hole]')].map(c => ({svg:!!c.querySelector('.wk-g svg'), txt:c.textContent})));
 ok('all the kinds are drawn, the tags are plain words', r.every(x => x.svg && !/[^\x00-\x7F]/.test(x.txt)) && r[1].txt == 'GOLD' && r[2].txt == 'BOMB' && /^KING \d+$/.test(r[8].txt), r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await H('g.holes.forEach((x, i) => { if (x.up) h.hit; }); return 1');
 // the old rules, one by one
 const clear = 'for (let i = 0; i < 9; i++) { const x = h.gp().holes[i]; if (x.up) { window.__k = 1; } }';
 await p.evaluate(() => { const h = window.Arcade._dbg.whack; h.set({combo:0}); });
 let s0 = (await H('return g.st'));
 await H('h.hit(1); return 1'); r = await H('return g'); ok('gold: 30 points', r.st.score == s0.score + 30 && !r.holes[1].up, r.st);
 s0 = r.st; await H('h.hit(2); return 1'); r = await H('return g');
 ok('a bomb costs a life and the combo, BOOM, a shake', r.st.lives == s0.lives - 1 && r.st.combo == 0 && r.pops.includes('BOOM') && r.fx.shakes >= 1 && r.st.score == s0.score, {st:r.st, fx:r.fx});
 s0 = r.st; await H('h.hit(3); return 1'); r = await H('return g'); const crk = r.holes[3];
 await H('h.hit(3); return 1'); r = await H('return g');
 ok('a helmet takes two bonks: CRACKED, then 25 points', crk.up && crk.tag == 'CRACKED' && crk.hp == 1 && !r.holes[3].up && r.st.score == s0.score + 25, {crk, st:r.st, s0});
 s0 = r.st; await H('h.hit(5); return 1'); r = await H('return g'); ok('a heart gives a life', r.st.lives == s0.lives + 1 && r.pops.includes('+1 LIFE'), r.st);
 await H('h.hit(6); return 1'); r = await H('return g'); ok('ice freezes the field', r.frozen > 3 && r.pops.includes('FREEZE'), r.frozen);
 await H('h.set({frozen:0.01}); return 1'); await W(200);
 // the king hops and is worth 150 x level
 await H('h.set({clear:1, whacks:0}); return 1'); s0 = (await H('return g.st')); await H('h.set({king:1}); return 1');
 r = await H('return g'); const k1 = r.holes.findIndex(x => x.type == "king" && x.up), khp = r.holes[k1] && r.holes[k1].hp;
 await H('h.hit(' + k1 + '); return 1'); r = await H('return g'); const k2 = r.holes.findIndex(x => x.type == "king" && x.up);
 ok('the king hops to another hole with one bonk less', k1 >= 0 && k2 >= 0 && k2 != k1 && r.holes[k2].hp == khp - 1 && r.holes[k2].tag == 'KING ' + (khp - 1), {k1, k2, khp, h:r.holes[k2]});
 for (let i = 0; i < 12; i++) { r = await H('return g'); const k = r.holes.findIndex(x => x.type == "king" && x.up); if (k < 0) break; await H('h.hit(' + k + '); return 1'); }
 r = await H('return g'); ok('the king is bonked: the record counts him, the Gold mallet is earned', !r.king && r.rec.k == 1 && /THE KING IS BONKED/.test(r.msg + '|' + (r.sayQ || []).join('|')), {king:r.king, rec:r.rec, msg:r.msg});
 // an escape costs a life; a thief takes points; gold does no harm
 await H('for (let i = 0; i < 9; i++) if (g.holes[i].up) h.hit(i); return 1'); await W(100); await H('h.set({lives:5, combo:0, level:1}); return 1');
 s0 = (await H('return g.st')); await H('h.show(0, "normal"); h.show(1, "gold"); h.show(2, "thief"); return 1'); await W(2600); r = await H('return g');
 ok('a gopher that ducks costs a life, a thief takes 50 points, gold does no harm', r.st.lives == s0.lives - 1 && r.st.score == s0.score - 50 && r.pops.includes('MISSED') && r.pops.includes('-50'), {st:r.st, s0, pops:r.pops});
 // combo, the empty hole, powers
 await H('h.set({clear:1, whacks:0, combo:6}); h.hit(8); return 1'); r = await H('return g'); ok('an empty hole ends the row and says so', r.st.combo == 0 && r.pops.includes('COMBO LOST'), r.pops);
 s0 = r.st; await H('h.show(0, "normal"); h.show(1, "bomb"); h.show(2, "helmet"); return 1'); await p.keyboard.press('Q'); await W(120); r = await H('return g');
 ok('capital Q (Caps Lock) fires Quake: gophers bonked, the bomb left alone', r.st.charges.quake == s0.charges.quake - 1 && !r.holes[0].up && !r.holes[2].up && r.holes[1].up && r.st.lives == s0.lives && r.st.score == s0.score + 10 + 25, {st:r.st, s0, holes:r.holes.slice(0, 3)});
 await p.click('[data-ab=shield]'); await W(100); r = await H('return g'); s0 = r.st; ok('the Shield button: 3 blocks, the charge is used', r.st.shield == 3 && r.st.charges.shield == 0, r.st);
 await H('h.hit(1); return 1'); r = await H('return g'); ok('the shield takes the bomb, no life is lost', r.st.lives == s0.lives && r.st.shield == 2, r.st);
 await p.keyboard.press('2'); await W(100); r = await H('return g'); ok('2 fires Freeze', r.frozen > 3.5 && r.st.charges.freeze == 0, r.frozen); await H('h.set({frozen:0.01}); return 1'); await W(150);
 if (shot) { await H('h.show(3, "tank"); h.show(4, "speedy"); h.show(5, "thief"); h.show(7, "helmet"); h.hit(7); return 1'); await W(250); await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); await H('for (let i = 0; i < 9; i++) if (g.holes[i].up && g.holes[i].type != "tank") h.hit(i); h.hide; return 1'); }
 // level up and the records
 await H('for (let i = 0; i < 9; i++) if (g.holes[i].up && g.holes[i].type != "bomb") { const x = g.holes[i]; for (let n = 0; n < 60 && h.gp().holes[i].up; n++) h.hit(i); } return 1'); await W(100);
 await H('h.set({level:4, whacks:17, lives:5}); h.show(0, "normal"); h.hit(0); return 1'); r = await H('return g');
 ok('filling the bar is the next level: level 5 brings the king and a power, the record is kept', r.st.level == 5 && r.st.whacks == 0 && r.king && r.rec.lv == 5 && /GOPHER KING/.test(r.msg + '|' + (r.sayQ || []).join('|')), {st:r.st, rec:r.rec, msg:r.msg});
 // Animations off
 await p.evaluate(() => { window.Arcade.__lf = window.Arcade.lowFx; window.Arcade.lowFx = true; }); await W(500); const f0 = (await H('return g.fx')), sc0 = (await H('return g.st.score'));
 await H('h.show(6, "normal"); h.hit(6); h.show(6, "bomb"); h.hit(6); return 1'); r = await H('return g');
 ok('Animations off: the bonk and the bomb still count, no mallet, stars or shake', r.st.score > sc0 && r.fx.mallets == f0.mallets && r.fx.stars == f0.stars && r.fx.shakes == f0.shakes && (await p.evaluate(() => document.querySelector('[data-gp=wk-wrap] [data-fx]').dataset.fx)) == '0', {fx:r.fx, f0});
 await p.evaluate(() => { window.Arcade.lowFx = window.Arcade.__lf; });
 // save, reload, loaded-and-closed, resume
 await H('for (let i = 0; i < 9; i++) for (let n = 0; n < 40 && h.gp().holes[i].up && h.gp().holes[i].type != "bomb"; n++) h.hit(i); return 1'); await W(200); const mid = (await H('return g.st'));
 await p.evaluate(app+'.closeAll()'); await W(800);
 const snap = await saved(p); console.log('   saved snapshot:', String(snap).slice(0, 200));
 ok('the snapshot has exactly its old fields', (() => { try { return Object.keys(JSON.parse(snap)).sort().join() == 'bestCombo,charges,level,lives,score,shield,whacks'; } catch(e) { return false; } })(), snap && snap.slice(0, 160));
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await W(6500);
 await p.reload(); await W(5500); await quiet(p); await open(p, app); await quiet(p); B = await box(p);
 r = await H('return g'); ok('after a reload: WELCOME BACK with the level, score and lives; the records and mallets are still there', !r.run && r.scr && r.pend && /WELCOME BACK/.test(r.scrTxt) && r.scrTxt.includes('Level ' + mid.level) && r.scrTxt.includes(mid.lives + ' lives left') && r.rec.k == 1 && r.rec.lv == 5, {t:r.scrTxt, mid, rec:r.rec});
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await W(800); const snap2 = await saved(p);
 ok('loaded and closed again without choosing: it is still saved, unchanged', snap2 && snap2 == snap, {snap2:snap2 && snap2.slice(0, 80)});
 await open(p, app); await quiet(p); await p.click('[data-gp=wk-b1]'); await W(300); await H(calm + 'return 1'); r = await H('return g');
 ok('New game starts at level 1, and the old game is still the saved one until the first bonk', r.run && r.st.level == 1 && r.st.score == 0 && r.pend, r.st);
 await p.evaluate(app+'.closeAll()'); await W(800); ok('closed before a bonk: the old game is still saved', (await saved(p)) == snap);
 await open(p, app); await quiet(p); await p.click('[data-gp=wk-b2]'); await W(250); r = await card(p);
 ok('the card after the king and level 5: Pine and Gold mallets are open', r && r.mals == 'wood11,pine10,gold10,carrot00,party00' && /^5\|/.test(r.recs), r && {m:r.mals, recs:r.recs});
 await p.click('[data-mal=gold]'); await W(150); ok('the Gold mallet can be picked and is kept', (await H('return g.mal')) == 'gold' && JSON.parse(await p.evaluate(() => localStorage.getItem('wl-whack-rec'))).mal == 'gold');
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.click('[data-gp=wk-ok]'); await W(150);
 await p.keyboard.press(' '); await W(300); await H(calm + 'return 1'); r = await H('return g');
 ok('Space on WELCOME BACK resumes: level, score, lives, powers and shield are back', r.run && !r.pend && r.st.level == mid.level && r.st.score == mid.score && r.st.lives == mid.lives && r.st.shield == mid.shield && JSON.stringify(r.st.charges) == JSON.stringify(mid.charges) && /WELCOME BACK/.test(r.msg + '|' + (r.sayQ || []).join('|')), {st:r.st, mid});
 // the end of a game
 await H('h.set({clear:1, lives:1, shield:0, combo:0}); h.show(0, "normal"); h.show(1, "bomb"); h.hit(0); return 1'); const endScore = (await H('return g.st.score'));
 await p.mouse.move(...(await hole(p, 4))); await H('h.hit(1); return 1'); r = await H('return g'); ok('the last life: the game stops', !r.run && !r.st, r);
 await W(520); await p.mouse.down(); await p.mouse.up(); await p.keyboard.press('Enter'); await W(150); r = await H('return g');
 ok('the end screen stays for 0.7 s: a click or Enter right away does not start a new game', !r.run && r.scr && /OUT OF LIVES/.test(r.scrTxt) && r.scrTxt.includes('Level ' + mid.level), r.scrTxt);
 ok('the game counted: 1 game, the best score is kept', r.rec.g == 1 && r.rec.sc == endScore && r.lastEnd.best.includes('score'), {rec:r.rec, endScore, le:r.lastEnd});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // Rush: 60 seconds, no lives, its own best score, pays and saves nothing
 const money = () => p.evaluate(`JSON.stringify([${app}.P.tickets, ${app}.P.earned, (${app}.P.saves||{})['whack']])`); const m0 = await money();
 await W(800); r = await p.evaluate(() => document.querySelector('[data-gp=wk-b1]').textContent); await p.click('[data-gp=wk-b1]'); await W(250); await H(calm + 'return 1'); let g = await H('return g');
 ok('after level 5 the end screen offers Rush, and it starts: 60 seconds on the clock, no hearts', r == 'Rush: 60 seconds' && g.run && g.inRush && g.rush && g.tl > 58 && g.tl <= 60 && /RUSH/.test(g.msg + '|' + (g.sayQ || []).join('|')) && /^TIME \d+$/.test(await p.evaluate(() => document.querySelector('[data-gp=wk-lives]').textContent.trim())), {r, tl:g.tl, msg:g.msg});
 await H('h.show(0, "normal"); h.hit(0); h.show(1, "bomb"); return 1'); const t1 = (await H('return g.tl')), l1 = (await H('return g.st.lives')); await H('h.hit(1); return 1'); g = await H('return g');
 ok('Rush: a bonk scores, a bomb takes 3 seconds and no life', g.st.score == 10 && Math.abs((t1 - g.tl) - 3) < .4 && g.st.lives == l1 && g.run && /3 SECONDS LOST/.test(g.msg + '|' + (g.sayQ || []).join('|')), {tl:g.tl, t1, st:g.st, msg:g.msg});
 await H('h.show(2, "heart"); h.hit(2); return 1'); const t2 = (await H('return g.tl')); ok('Rush: a heart gives 3 seconds', t2 - g.tl > 2.5 && (await H('return g.pops')).includes('+3 SECONDS'), {t2, tl:g.tl});
 await H('h.show(3, "normal"); return 1'); await W(2300); g = await H('return g'); ok('Rush: a gopher that ducks takes 3 seconds', t2 - g.tl > 5 && g.pops.includes('MISSED') && g.run, {t2, tl:g.tl});
 await p.keyboard.press('w'); await W(600); const fa = (await H('return g.tl')); await W(700); const fb = (await H('return g.tl')); ok('Rush: the clock stands still while the field is frozen', Math.abs(fa - fb) < .05 && (await H('return g.frozen')) > 0, {fa, fb});
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 const rs = (await H('return g.st.score')); await H('h.set({frozen:0.01, tl:0.4}); return 1'); await W(700); g = await H('return g');
 ok('Rush: at 0 the game stops, the best Rush score is kept, the normal records are untouched', !g.run && g.rec.rb == rs && g.rec.rg == 1 && g.rec.g == 1 && g.rec.sc == endScore && g.lastEnd.rush && g.lastEnd.nb, {rec:g.rec, rs, le:g.lastEnd});
 await W(1300); g = await H('return g'); ok('Rush: TIME IS UP screen with Rush again and Normal game', g.scr && /TIME IS UP/.test(g.scrTxt) && /Rush again/.test(g.scrTxt) && /Normal game/.test(g.scrTxt) && /pays no tickets/.test(g.scrTxt), g.scrTxt);
 ok('Rush paid nothing and saved nothing', (await money()) == m0, {m0, m1:await money()});
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.evaluate(app+'.closeAll()'); await W(800); ok('a finished game leaves no saved game behind', (await saved(p)) === undefined || (await saved(p)) == 'null', await saved(p));
 await open(p, app); await quiet(p); r = await H('return g'); ok('opening it again: the start screen', !r.run && /WHACK-A-GOPHER/.test(r.scrTxt), r.scrTxt);
 await W(800); await p.click('[data-gp=wk-b0]'); await W(200); ok('Start by a click', (await H('return g.run')));
 // Learning on: the gophers hold answers on a drawn sign
 await p.evaluate(app+'.closeAll()'); await W(500); const eduWas = await p.evaluate(`(()=>{ const P = ${app}.P; if (!P.edu) return null; const w = !!P.edu.on; P.edu.on = true; return w; })()`);
 if (eduWas === null) console.log('   (no A.edu here: the Learning-on check is skipped)'); else {
  await open(p, app); await quiet(p); await p.click('[data-gp=wk-b0]'); await W(250); await H(calm + 'return 1'); let g = await H('return g');
  ok('Learning on: the question is shown', g.learn && g.ans != null && /WHACK THE ANSWER/.test(g.msg + '|' + (g.sayQ || []).join('|')), {learn:g.learn, msg:g.msg});
  let found = null; for (let n = 0; n < 60 && !found; n++) { await H('h.set({clear:1}); h.show(0, "normal"); return 1'); g = await H('return g'); if (g.holes[0].label === g.ans) found = g; }
  const sg = await p.evaluate(() => { const c = document.querySelector('[data-hole="0"]'); const d = [...c.querySelectorAll('.wk-g > div')].find(x => x.style.display == 'block' && x.textContent); return d ? d.textContent : null; });
  ok('Learning on: a gopher holds its answer on a sign', found && sg == String(found.ans), {sg, ans:found && found.ans});
  const l0 = found.st.lives; await H('h.hit(0); return 1'); g = await H('return g'); ok('Learning on: the right answer scores and costs nothing', g.st.score > 0 && g.st.lives == l0 && g.st.combo == 1, g.st);
  await W(100); found = null; for (let n = 0; n < 60 && !found; n++) { await H('h.set({clear:1}); h.show(0, "normal"); return 1'); g = await H('return g'); if (g.holes[0].label !== g.ans) found = g; }
  await H('h.hit(0); return 1'); g = await H('return g'); ok('Learning on: a wrong answer costs a life and shows the answer', found && g.st.lives == l0 - 1 && g.pops.includes('NOT THAT ONE') && /NOT QUITE/.test(g.msg + '|' + (g.sayQ || []).join('|')), {st:g.st, msg:g.msg});
  if (shot) { await H('h.show(1, "normal"); h.show(2, "gold"); h.show(4, "speedy"); return 1'); await W(250); await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)}); }
  await H('h.set({clear:1}); return 1'); await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(`${app}.P.edu.on = ${'${eduWas}'}`.replace('${eduWas}', String(eduWas))); }
 // records that cannot be read are never written over
 await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(() => localStorage.setItem('wl-whack-rec', '{broken')); await open(p, app); await quiet(p); r = await H('return g');
 await p.click('[data-gp=wk-b0]'); await W(200); await H(calm + 'h.show(0, "normal"); h.hit(0); return 1'); await p.evaluate(app+'.closeAll()'); await W(500);
 ok('records that cannot be read are left alone, the game still plays', r.recBad && (await p.evaluate(() => localStorage.getItem('wl-whack-rec'))) == '{broken');
 // a phone
 const ctx2 = await b.newContext({...devices['iPhone 12']}); await ctx2.route(/gstatic\.com|googleapis\.com/, q => q.abort()); const p2 = await ctx2.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
 await p2.addInitScript(s => { if (!sessionStorage.getItem('wl-test-init')) { sessionStorage.setItem('wl-test-init', '1'); localStorage.clear(); localStorage.setItem('wl-arcade-v1', JSON.stringify(s)); } localStorage.setItem('wl-road-welcomed','1'); }, {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1});
 await p2.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p2.waitForTimeout(5500); await quiet(p2); await open(p2, app); await quiet(p2);
 const H2 = mk(p2); let B2 = await box(p2); r = await H2('return g');
 ok('phone: the board fits the screen, the start screen says tap', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1 && r.touch && /Tap Quake/.test(r.scrTxt) && !/Q, W and E/.test(r.scrTxt), {B2, t:r.scrTxt});
 await p2.tap('[data-gp=wk-b2]'); await p2.waitForTimeout(300); r = await card(p2);
 ok('phone: the card fits, says tap', r && r.sh <= r.ch + 1 && r.okVis && /Tap a gopher/.test(r.txt) && /tap the buttons/.test(r.txt) && r.l >= -1 && r.r <= r.iw + 1, r && {sh:r.sh, ch:r.ch, l:r.l, r:r.r});
 if (shot) await p2.screenshot({path:shot.replace('.png','-8.png')});
 await p2.tap('[data-gp=wk-ok]'); await p2.waitForTimeout(200); await p2.tap('[data-gp=wk-b0]'); await p2.waitForTimeout(300); await H2(calm + 'h.show(4, "normal"); h.show(0, "gold"); return 1'); await p2.waitForTimeout(150);
 const c4 = await hole(p2, 4), c0 = await hole(p2, 0); await p2.touchscreen.tap(...c4); await p2.touchscreen.tap(...c0); await p2.waitForTimeout(80); r = await H2('return g');
 ok('phone: two taps bonk two gophers (10 + 30), combo 2', r.st.score == 40 && r.st.combo == 2, r.st);
 await p2.tap('[data-ab=shield]'); await p2.waitForTimeout(100); r = await H2('return g'); ok('phone: a tap on Shield uses it', r.st.shield == 3, r.st);
 if (shot) { await H2('h.show(1, "king"); h.show(2, "bomb"); h.show(3, "heart"); h.show(5, "ice"); return 1'); await p2.waitForTimeout(250); await p2.screenshot({path:shot.replace('.png','-9.png')}); }
 const E = errs.concat(errs2).filter(e => !/Failed to load resource|net::ERR/.test(e));
 ok('no page errors', E.length == 0, E.slice(0, 4));
 console.log(fails ? 'FAILED: ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })().catch(e => { console.error('TEST CRASHED', e); process.exit(2); });
