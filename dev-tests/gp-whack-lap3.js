// Games Polish, lap 3: Whack-a-Gopher (44u). Arrow keys and Space bonk, H / B / G on the screens, Tab inside the card, Gopher Parade
// (45 seconds, bonk in counting order, own records, no lives, tickets or saves, opens after 2 rounds of Bunny Patch), the Party mallet,
// and that the normal game, old record files and the saved game are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.whack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('whack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=wk-card]'); if (!c) return null; const k = c.firstChild, o = c.querySelector('[data-gp=wk-ok]').getBoundingClientRect(), ae = document.activeElement;
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:[...c.querySelectorAll('[data-tab]')].map(e => e.dataset.on).join(''),
     mals:[...c.querySelectorAll('[data-mal]')].map(e => e.dataset.mal + e.dataset.open + e.dataset.on).join(','), malFit:[...c.querySelectorAll('[data-mal]')].every(e => e.scrollWidth <= e.clientWidth + 1),
     pics:[...c.querySelectorAll('[data-pic]')].filter(e => e.querySelector('svg')).length, qlock:!!c.querySelector('[data-gp=wk-qlock]'), qgo:!!c.querySelector('[data-gp=wk-qgo]'), qbusy:!!c.querySelector('[data-gp=wk-qbusy]'),
     qrec:[...c.querySelectorAll('[data-qrec]')].map(e => e.textContent).join('|'), party:(c.querySelector('[data-gp=wk-party]') || {}).textContent || '',
     foc:ae && c.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.mal ? 'mal-' + ae.dataset.mal : ae.dataset.gp || '?') : '', ring:ae && c.contains(ae) ? getComputedStyle(ae).outlineStyle + ' ' + getComputedStyle(ae).outlineWidth : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=wk-card]'));
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['whack'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned])`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-whack-rec'));
 const btns = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]').getBoundingClientRect(); return [...document.querySelectorAll('[data-gp=wk-scr] button')].map(x => { const r = x.getBoundingClientRect(); return {t:x.textContent, l:x.dataset.locked || '', in:r.left >= w.left - .5 && r.right <= w.right + .5 && r.top >= w.top - .5 && r.bottom <= w.bottom + .5}; }); });
 const cur = q => q.evaluate(() => { const x = document.querySelector('[data-hole][data-cur="1"]'); return x ? {i:+x.dataset.hole, o:getComputedStyle(x).outlineStyle} : null; });
 const calm = 'h.set({spawnT:1e9, tankT:1e9});';
 const byNum = 'const at = n => g.holes.findIndex(x => x.up && x.label === n);';
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('whack'"), src.indexOf('\n}});\n', src.indexOf("A.register('whack'")));
 ok('no emoji or symbol characters in the Whack-a-Gopher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 ok('the parade never calls the score, over, stat or edu hooks', (() => { const a = blk.indexOf('const endParade'), z = blk.indexOf('const offK'); const e = blk.slice(a, z); return a > 0 && !/api\.(score|over|edu)|stat\(/.test(e); })());
 // ---- an old record file (lap 2 fields only) loads unchanged ----
 const OLD = {g:5,lv:6,sc:900,cb:12,k:1,t:2,mal:'gold',rb:300,rg:2,pb:31,pg:1,pc:1};
 await quiet(p); await p.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), OLD);
 await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c, bs = await btns(p);
 ok('an old record file loads unchanged and is not rewritten on opening', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await recLS(p)) == JSON.stringify(OLD) && r.mal == 'gold' && !r.recBad, r.rec);
 ok('start screen: five buttons inside the board, Gopher Parade locked (1 patch round so far)', !r.run && bs.length == 6 && bs.every(x => x.in) && bs[4].t == 'Gopher Parade: play 2 patches' && bs[4].l == '1' && bs[3].t == 'Bunny Patch' && !r.parOpen, bs);
 ok('start screen names the keys on a computer', /Arrow keys and Space bonk too\. H opens How to play\./.test(r.scrTxt) && /Q, W and E/.test(r.scrTxt), r.scrTxt);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- H, G, Tab ----
 await p.keyboard.press('h'); await W(200); c = await card(p);
 ok('H opens How to play: five mallets, the arrow keys are named, it fits', c && c.tabs == '10000' && c.mals == 'wood10,pine10,gold11,carrot10,party00' && /Arrow keys move a ring and Space bonks/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && c.malFit && c.pics == 10 && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Tab'); await W(80); c = await card(p); const f1 = c.foc, ring1 = c.ring;
 await p.keyboard.press('Tab'); await W(80); c = await card(p); const f2 = c.foc;
 ok('Tab walks the card: the first tab, then the next, with a ring', f1 == 'tab0' && f2 == 'tab1' && /solid 3px/.test(ring1), {f1, f2, ring1});
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await W(80); c = await card(p);
 ok('Shift+Tab goes back and round to Got it', c.foc == 'wk-ok', c.foc);
 const seen = []; for (let n = 0; n < 12; n++) { await p.keyboard.press('Tab'); seen.push((await card(p)).foc); }
 ok('Tab never leaves the card and skips the locked mallet', seen.every(x => x) && !seen.includes('mal-party') && seen.includes('mal-carrot') && seen.includes('tab2') && seen[0] == 'tab0' && seen[10] == 'tab0', seen);
 await p.focus('[data-tab="2"]'); await p.keyboard.press('Enter'); await W(200); c = await card(p);
 ok('Enter on the Parade tab: its page, locked, four drawn gophers, it fits, the focus stays on the tab', c && c.tabs == '00100' && c.qlock && !c.qgo && c.pics == 4 && c.foc == 'tab2' && /Bonk them in counting order: 1, 2, 3/.test(c.txt) && /A wrong number hurts nobody/.test(c.txt) && /You have 45 seconds/.test(c.txt) && /pays no tickets and is not saved/.test(c.txt) && /Rounds so far: 1 of 2/.test(c.txt) && c.qrec == '0|0|0' && /Score 25 in one parade/.test(c.party) && c.sh <= c.ch + 1 && c.okVis && !c.bad, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press('H'); await W(200); ok('H closes the card, the game stays open', !(await hasCard(p)) && !(await H('return g.run')));
 await p.keyboard.press('g'); await W(250); c = await card(p); ok('G while locked opens the Parade page and starts nothing', c && c.tabs == '00100' && c.qlock && !(await H('return g.run')), c && c.tabs);
 await p.keyboard.press('Escape'); await W(200); ok('Escape closes the card first', !(await hasCard(p)) && !!(await H('return 1')));
 // ---- arrow keys and Space in the normal game ----
 const m0 = await money(p, app);
 await p.keyboard.press('Enter'); await W(250); await H(calm + 'return 1'); r = await H('return g');
 ok('Enter starts the normal game, no ring yet', r.run && r.mode == 'normal' && r.cur == -1 && !(await cur(p)), {run:r.run, cur:r.cur});
 await p.keyboard.press('Space'); r = await H('return g'); ok('Space with no ring bonks nothing', r.st.score == 0 && r.fx.mallets == 0, r.st);
 await p.keyboard.press('ArrowLeft'); let k1 = await cur(p); await p.keyboard.press('ArrowLeft'); let k2 = await cur(p); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); let k3 = await cur(p); await p.keyboard.press('ArrowLeft'); let k4 = await cur(p);
 ok('the first arrow shows the ring in the middle, then it moves and stops at the edge', k1 && k1.i == 4 && k1.o == 'dashed' && k2.i == 3 && k3.i == 0 && k4.i == 0, {k1, k2, k3, k4});
 await H('h.show(0, "normal"); return 1'); await W(200); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('Space'); await W(100); r = await H('return g');
 ok('Space bonks the gopher in the ring: 10 points as by a click', r.st.score == 10 && r.st.combo == 1 && !r.holes[0].up && r.pops.includes('+10'), {st:r.st, pops:r.pops});
 await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await H('h.show(4, "bomb"); return 1'); const l0 = (await H('return g.st.lives')); await p.keyboard.press('Space'); await W(80); r = await H('return g');
 ok('a bomb bonked by Space costs a life as before', r.st.lives == l0 - 1 && r.cur == 4, {l0, st:r.st, cur:r.cur});
 await H('h.show(8, "normal"); return 1'); await W(150); const hb = await p.evaluate(() => { const q = document.querySelector('[data-hole="8"]').getBoundingClientRect(); return {x:q.left + q.width/2, y:q.top + q.height/2}; }); await p.mouse.click(hb.x, hb.y); await W(100); r = await H('return g');
 ok('a click bonks as before and takes the ring away', r.st.score > 10 && r.cur == -1 && !(await cur(p)), {st:r.st, cur:r.cur});
 await p.keyboard.press('ArrowDown'); await H('h.show(4, "normal"); return 1'); await p.keyboard.press('Enter'); await W(450); r = await H('return g'); const sc1 = r.st.score;
 await p.keyboard.press('Space'); await W(100); r = await H('return g');
 ok('Enter still pauses; the Space that goes on bonks nothing', !r.paused && r.readyT > 0 && r.st.score == sc1, {p:r.paused, rt:r.readyT, sc:r.st.score, sc1});
 await W(800); await H('h.show(4, "normal"); return 1'); await p.keyboard.press('Space'); await W(80); r = await H('return g'); ok('after READY the ring bonks again', r.st.score > sc1, r.st);
 const snap = await H('return h.snapNow()'); ok('the saved game has the old seven fields only', snap && Object.keys(snap).join() == 'level,score,lives,whacks,charges,shield,bestCombo', snap);
 // ---- end the game; one more patch round opens the parade ----
 await H('h.set({clear:1, lives:1, shield:0}); h.show(1, "bomb"); h.hit(1); return 1'); await W(1400); r = await H('return g'); bs = await btns(p);
 ok('OUT OF LIVES as before with five buttons on the board', !r.run && /OUT OF LIVES/.test(r.scrTxt) && bs.length == 6 && bs.every(x => x.in) && bs[4].l == '1' && r.rec.g == 6, {t:r.scrTxt, bs});
 const m1 = await money(p, app);
 await p.keyboard.press('b'); await W(300); r = await H('return g'); ok('B starts Bunny Patch', r.run && r.mode == 'patch', r.mode);
 await H('h.set({pq:[]}); return 1'); await W(600); await W(1300); r = await H('return g'); bs = await btns(p);
 ok('the second patch round opens Gopher Parade', !r.run && r.rec.pg == 2 && r.parOpen && /PATCH DONE/.test(r.scrTxt), {rec:r.rec, t:r.scrTxt});
 await p.click('[data-gp=wk-b1]'); await W(300); r = await H('return g'); bs = await btns(p);
 ok('Normal game, then the start buttons show Gopher Parade open', r.run && r.mode == 'normal');
 await H('h.set({clear:1, lives:1, shield:0}); h.show(1, "bomb"); h.hit(1); return 1'); await W(1400); bs = await btns(p);
 ok('the end screen: Gopher Parade is open', bs.length == 6 && bs[4].t == 'Gopher Parade' && !bs[4].l && bs.every(x => x.in), bs);
 const m2 = await money(p, app), s2 = await saved(p, app);
 // ---- Gopher Parade ----
 await p.keyboard.press('g'); await W(250); r = await H('return g');
 ok('G starts Gopher Parade: 45 seconds, no powers shown, a line under the field', r.run && r.mode == 'parade' && r.par && r.inRush && r.tl > 44 && r.tl <= 45 && r.st.score == 0 && /GOPHER PARADE/.test(r.msg + '|' + (r.sayQ || []).join('|')) && (await p.evaluate(() => { const a = document.querySelector('[data-ab]'), l = document.querySelector('[data-gp=wk-pline]'); return a.parentNode.style.display == 'none' && /counting order/.test(l.textContent) && !!l.querySelector('svg'); })), {mode:r.mode, tl:r.tl, msg:r.msg});
 await W(700); r = await H('return g'); const up = r.holes.filter(x => x.up);
 ok('the first wave: three gophers in party hats with 1, 2 and 3', up.length == 3 && up.every(x => x.type == 'party') && up.map(x => x.label).sort().join() == '1,2,3' && r.wN == 3 && r.wNext == 1, r.holes);
 ok('the hats and number signs are drawn', await p.evaluate(() => { const hs = [...document.querySelectorAll('[data-hole]')].filter(h => h.querySelector('.wk-g svg circle[cy="-4"]')); return hs.length == 3 && hs.every(h => /^[123]$/.test(h.querySelector('.wk-g').lastChild.textContent) && h.querySelector('.wk-g').lastChild.style.display == 'block'); }));
 ok('the bunting is drawn on the field', await p.evaluate(() => document.querySelectorAll('[data-gp=wk-field] svg path[d$="h18 l-9 17 Z"]').length == 12));
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('a parade is never the saved game', (await H('return h.snapNow()')) === null);
 await H(byNum + 'h.hit(at(1)); return 1'); r = await H('return g');
 ok('number 1: one point', r.st.score == 1 && r.wNext == 2 && r.holes.filter(x => x.up).length == 2 && r.pops.includes('+1'), r.st);
 await H(byNum + 'h.hit(at(3)); return 1'); r = await H('return g');
 ok('number 3 before 2: nobody is hurt, the wave ducks, no points lost', r.st.score == 1 && r.wMiss == 1 && r.holes.every(x => !x.up) && r.wN == 3 && r.wGap > .5 && /THAT WAS 3, NOT 2/.test(r.msg + '|' + (r.sayQ || []).join('|')) && r.pops.includes('NOT YET') && r.st.lives >= 1 && r.run, {st:r.st, msg:r.msg, wN:r.wN});
 await H('h.hit(0); return 1'); r = await H('return g'); ok('an empty hole costs nothing', r.st.score == 1 && r.run);
 await W(1000); r = await H('return g'); ok('a new wave of three comes', r.holes.filter(x => x.up).length == 3 && r.wNext == 1, r.holes);
 // by the keyboard: put the ring on number 1 and press Space
 const i1 = await H(byNum + 'return at(1)'); await p.keyboard.press('ArrowUp'); for (let n = 0; n < 2; n++) { await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowLeft'); }
 for (let n = 0; n < (i1/3|0); n++) await p.keyboard.press('ArrowDown'); for (let n = 0; n < i1 % 3; n++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Space'); await W(80); r = await H('return g');
 ok('the ring and Space bonk number 1 in the parade', r.cur == i1 && r.st.score == 2 && r.wNext == 2, {i1, cur:r.cur, st:r.st});
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await H(byNum + 'h.hit(at(2)); return 1'); await H(byNum + 'h.hit(at(3)); return 1'); r = await H('return g');
 ok('a whole wave counted: 2 more points and the next wave has four', r.st.score == 6 && r.wDone == 1 && r.wBig == 3 && r.wN == 4 && /WAVE OF 3 COUNTED/.test(r.msg + '|' + (r.sayQ || []).join('|')), {st:r.st, msg:r.msg, wN:r.wN});
 await W(700); r = await H('return g'); ok('four gophers with 1 to 4', r.holes.filter(x => x.up).map(x => x.label).sort().join() == '1,2,3,4', r.holes);
 await p.keyboard.press('q'); await p.keyboard.press('1'); r = await H('return g'); ok('the power keys do nothing in a parade', r.holes.filter(x => x.up).length == 4 && r.st.score == 6);
 const tA = r.tl; await p.keyboard.press('Enter'); await W(900); r = await H('return g'); const pz = await p.evaluate(() => (document.querySelector('[data-gp=wk-pause]') || {}).textContent || '');
 ok('the pause works in a parade and its clock waits', r.paused && Math.abs(r.tl - tA) < .15 && /Gopher Parade/.test(pz) && /6 points/.test(pz), {tA, tl:r.tl, pz});
 await p.keyboard.press('Enter'); await W(900);
 await H('h.set({wN:7, wave:1}); return 1'); r = await H('return g'); ok('a wave of seven', r.holes.filter(x => x.up).map(x => x.label).sort().join() == '1,2,3,4,5,6,7', r.holes);
 for (let n = 1; n <= 7; n++) await H(byNum + 'h.hit(at(' + n + ')); return 1'); r = await H('return g');
 ok('seven counted: 9 points, and seven stays the most', r.st.score == 15 && r.wN == 7 && r.wBig == 7, {st:r.st, wN:r.wN});
 await H('h.set({tl:.05}); return 1'); await W(300); r = await H('return g');
 ok('at 0 the parade stops: its own records, nothing else moved', !r.run && r.lastEnd.parade && r.lastEnd.score == 15 && r.lastEnd.nb && !r.lastEnd.nm && r.rec.qb == 15 && r.rec.qg == 1 && r.rec.qw == 7 && r.rec.g == 7 && r.rec.sc == 900 && r.rec.pb == 31 && r.rec.rb == 300, {le:r.lastEnd, rec:r.rec});
 ok('a parade pays no tickets and saves nothing', (await money(p, app)) == m2 && (await saved(p, app)) == s2, {m2, now:await money(p, app)});
 await p.keyboard.press('Enter'); await W(150); ok('the press you were still making does not start again (0.7 s wait)', !(await H('return g.run')));
 await W(1300); r = await H('return g'); bs = await btns(p);
 ok('PARADE OVER screen', /PARADE OVER/.test(r.scrTxt) && /15 points/.test(r.scrTxt) && /2 waves counted/.test(r.scrTxt) && /A new best parade/.test(r.scrTxt) && /pays no tickets/.test(r.scrTxt) && bs.map(x => x.t).join() == 'Parade again,Normal game,How to play' && bs.every(x => x.in), {t:r.scrTxt, bs});
 if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // a second parade to 26 earns the Party mallet; a third, lower one lowers nothing
 await p.keyboard.press('g'); await W(300);
 for (const n of [3,4,5,6]) { await H('h.set({wN:' + n + ', wave:1}); return 1'); for (let k = 1; k <= n; k++) await H(byNum + 'h.hit(at(' + k + ')); return 1'); }
 r = await H('return g'); ok('waves of 3, 4, 5 and 6 are 26 points', r.st.score == 26 && r.run, r.st);
 await H('h.set({tl:.05}); return 1'); await W(300); r = await H('return g');
 ok('25 or more in one parade earns the Party mallet', r.lastEnd.nm && r.lastEnd.nb && r.rec.qb == 26 && r.rec.qg == 2 && r.rec.qw == 7, {le:r.lastEnd, rec:r.rec});
 await W(1300); r = await H('return g'); ok('the end screen names the new mallet', /New mallet: Party/.test(r.scrTxt), r.scrTxt);
 await p.keyboard.press('h'); await W(250); c = await card(p);
 ok('H after a parade opens its page: records 26, 2, 7 and a Play button', c && c.tabs == '00100' && c.qrec == '26|2|7' && c.qgo && !c.qlock && /You have the Party mallet/.test(c.party) && c.sh <= c.ch + 1, c);
 await p.click('[data-tab="0"]'); await W(200); await p.click('[data-mal=party]'); await W(150); c = await card(p);
 ok('the Party mallet can be picked and is kept', c.mals == 'wood10,pine10,gold10,carrot10,party11' && c.malFit && c.sh <= c.ch + 1 && JSON.parse(await recLS(p)).mal == 'party' && (await H('return g.mal')) == 'party', c.mals);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-tab="2"]'); await W(200); await p.click('[data-gp=wk-qgo]'); await W(300); r = await H('return g'); ok('Play Gopher Parade on the card starts one', r.run && r.mode == 'parade' && !r.card);
 await W(700); await H(byNum + 'h.hit(at(1)); return 1'); await W(250); const mal = await H('return g.fx.mallets');
 await H('h.set({tl:.05}); return 1'); await W(300); r = await H('return g');
 ok('a lower parade lowers nothing', r.lastEnd.score == 1 && !r.lastEnd.nb && r.rec.qb == 26 && r.rec.qg == 3 && r.rec.qw == 7 && mal >= 1, {le:r.lastEnd, rec:r.rec});
 // ---- the normal game still saves and survives a reload ----
 await W(1300); await p.click('[data-gp=wk-b1]'); await W(300); await H(calm + 'h.set({level:4, lives:5}); h.show(0, "normal"); h.hit(0); return 1'); r = await H('return g'); const lvS = r.st.level, scS = r.st.score;
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await saved(p, app));
 ok('closing a normal game saves it with the old fields', sv && sv.level == lvS && sv.score == scS && Object.keys(sv).join() == 'level,score,lives,whacks,charges,shield,bestCombo', sv);
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g'); bs = await btns(p);
 ok('after a reload: WELCOME BACK, the parade records and the Party mallet are there', r.pend && /WELCOME BACK/.test(r.scrTxt) && r.rec.qb == 26 && r.rec.qg == 3 && r.rec.pb == 31 && r.rec.sc == 900 && r.mal == 'party' && bs.length == 3, {s:r.scrTxt, rec:r.rec});
 await p.keyboard.press('g'); await p.keyboard.press('b'); await W(250); r = await H('return g'); ok('G and B do nothing over a waiting saved game', !r.run && r.pend && !r.card);
 await p.keyboard.press('h'); await W(250); await p.click('[data-tab="2"]'); await W(200); c = await card(p); ok('the Parade page has no Play button over a waiting saved game', c && c.qbusy && !c.qgo, c && c.txt.slice(-120));
 await p.keyboard.press('Escape'); await W(200); await p.click('[data-gp=wk-b0]'); await W(300); r = await H('return g');
 ok('Resume gives the saved level and score', r.run && r.mode == 'normal' && r.st.level == lvS && r.st.score == scS, r.st);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone (emulated iPhone 12, touch) ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await quiet(q); await q.evaluate(() => localStorage.setItem('wl-whack-rec', JSON.stringify({g:5,lv:6,sc:900,cb:12,k:1,t:2,mal:'gold',pb:31,pg:2,pc:1})));
 await open(q, M.app); await quiet(q); let g = await HM('return g'); bs = await btns(q); const BM = await box(q);
 ok('phone: five buttons on the board, no keyboard line', g.touch && bs.length == 6 && bs.every(x => x.in) && bs[4].t == 'Gopher Parade' && !/Arrow keys/.test(g.scrTxt), {bs, t:g.scrTxt});
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-gp=wk-b2]'); await q.waitForTimeout(250); c = await card(q); ok('phone: How to play fits and does not name the arrow keys', c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.malFit && !/Arrow keys/.test(c.txt), c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, malFit:c.malFit});
 await q.tap('[data-tab="2"]'); await q.waitForTimeout(250); c = await card(q); ok('phone: the Parade page fits', c && c.tabs == '00100' && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.qgo, c && {sh:c.sh, ch:c.ch});
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=wk-qgo]'); await q.waitForTimeout(1000); g = await HM('return g');
 const i = await HM(byNum + 'return at(1)'); await q.tap('[data-hole="' + i + '"]'); await q.waitForTimeout(150); g = await HM('return g');
 ok('phone: a tap bonks number 1', g.mode == 'parade' && g.st.score == 1 && g.wNext == 2, g.st);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
