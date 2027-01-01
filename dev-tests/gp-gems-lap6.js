// Games Polish, lap 6: Gem Match (49u). The Garden Tray for 12 medal points (`tr` may be 2), a beam when a striped gem clears its line and a ring
// when a rainbow ring goes (Animations on only), a rainbow ring counts as a swap you still have, a fresh tray keeps special gems, 1 to 5 turn the card's pages,
// TODAY'S ORDER (one order a day made from the date, the card's fifth page; records dd, ds, dn, d3, dg).
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.gems, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('gems')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=gm-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=gm-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=gm-ok]').getBoundingClientRect(), ae = document.activeElement, sw = c.querySelector('[data-gp=gm-tray]'), gs = c.querySelector('[data-gp=gm-gard]'), mp = c.querySelector('[data-gp=gm-mpts]'), gr = c.querySelector('[data-gp=gm-grow]'), tabs = [...c.querySelectorAll('[data-gp^=gm-tab]')], dp = c.querySelector('[data-gp=gm-dpic]'), dg = c.querySelector('[data-gp=gm-dgo]'), dn = c.querySelector('[data-gp=gm-dnote]'), dst = c.querySelector('[data-gp=gm-dstars]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, t:r.top, b:r.bottom, iw:innerWidth, ih:innerHeight, okVis:o.top >= 0 && o.bottom <= innerHeight, bad:/[^\x00-\x7F]/.test(k.textContent), foc:ae && ae.dataset ? (ae.dataset.gp || '') : '',
     pts:mp ? mp.dataset.pts : null, sw:sw ? sw.dataset.open + sw.dataset.on + ':' + sw.textContent : null, gs:gs ? gs.dataset.open + gs.dataset.on + ':' + gs.textContent : null, gpic:!!c.querySelector('[data-gp=gm-gpic]'), gfit:gr ? gr.scrollWidth <= gr.clientWidth + 1 : null,
     nTab:tabs.length, tabTops:[...new Set(tabs.map(e => Math.round(e.getBoundingClientRect().top)))].length, tabFit:tabs.every(e => e.scrollWidth <= e.clientWidth + 1), tabIn:tabs.every(e => e.getBoundingClientRect().right <= r.right - 8),
     dneed:dp ? dp.dataset.need : null, dkey:dp ? +dp.dataset.key : null, dm:dp ? +dp.dataset.m : null, dgo:dg ? dg.dataset.open + ':' + dg.textContent : null, dnote:dn && dn.style.display != 'none' ? dn.textContent : '', dstars:dst ? dst.dataset.stars : null, drec:[...c.querySelectorAll('[data-gp=gm-drec] [data-rec]')].map(e => e.dataset.rec + ':' + e.textContent).join(),
     nGo:[...c.querySelectorAll('button')].filter(e => e.dataset.go == '1' || e.dataset.gp == 'gm-ok').length}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=gm-card]'));
 const settle = async (q, HH) => { for (let i=0;i<50;i++) { await q.waitForTimeout(120); const r = await HH('return [g.anim, g.st]'); if (r[0] <= 0 || r[1] != 'play') break; } await q.waitForTimeout(80); };
 const live = () => p.evaluate(app+'.state.liveScore||0'), tix = () => p.evaluate(app+'.state.tickets');
 const raw = q => q.evaluate(() => localStorage.getItem('wl-gems-rec'));
 const base = () => [...Array(8)].map((_, y) => [...Array(8)].map((_, x) => (x + 2*y) % 5));   // no three in a line and no swap that makes one
 const zero = () => [...Array(8)].map(() => Array(8).fill(0));
 // row 7 gets two of a kind at the left and the third one above the third place: the swap [2,6] <-> [2,7] lines them up
 const row3 = () => { const m = base(), k = 2; m[7][0] = k; m[7][1] = k; m[6][2] = k; return m; };
 const setB = (HH, m, extra) => HH('h.set(' + JSON.stringify(Object.assign({k:m}, extra || {})) + '); return 1');
 const bans = async (q, HH, ms) => { const seen = []; for (let i=0;i<ms/150;i++) { const r = await HH('return [g.ban].concat(g.banQ)'); for (const s of r) if (s && !seen.includes(s)) seen.push(s); await q.waitForTimeout(150); } return seen; };
 const quizOff = async (q, HH) => { let r = await HH('return g.st'); if (r == 'quiz') { await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /skip|no thanks|give up/i.test(e.textContent)); if (x) x.click(); }); await q.waitForTimeout(800); } };
 const src = fs.readFileSync('games-more.js', 'utf8'), blk = src.slice(src.indexOf("A.register('gems'"), src.indexOf("A.register('maze'") - 300);
 ok('no emoji or symbol characters in the Gem Match code', blk.length > 5000 && !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 // a record file from before this build: eleven medal points, the Slate Tray on
 const OLD = JSON.stringify({bs:9000, bl:3, bc:5, gm:9995, sp:9, g:5, sk:'frost', od:[3,2,2,1,1,1,1,1,1,1], og:14, ow:11, rb:1200, rc:4, rg:3, rf:3, tr:1});
 await p.evaluate(s => localStorage.setItem('wl-gems-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 ok('old records load unchanged: eleven points, the Slate Tray on, the Garden Tray shut, nothing announced or written', r.st == 'ready' && r.mpts == 11 && r.GARD_NEED == 12 && !r.gardOpen && !r.gardOn && !r.tray5 && r.trayOn && !r.ban && !r.banQ.length && (await raw(p)) == OLD, [r.mpts, r.gardOpen, r.gardOn, r.trayOn, r.ban]);
 await p.keyboard.press('h'); await p.waitForTimeout(450);
 for (const [key, tab] of [['4', 3], ['2', 1], ['3', 2], ['1', 0], ['4', 3]]) { await p.keyboard.press(key); await p.waitForTimeout(200); r = await H('return g'); c = await card(p); ok('the card: ' + key + ' turns to page ' + (tab + 1) + ' and it fits', r.helpOpen && r.helpTab == tab && c && c.sh <= c.ch + 1 && c.okVis && !c.bad, [r.helpTab, c && c.sh, c && c.ch]); }
 ok('the Medals page: the Garden Tray row is shut and says what it needs, the Slate switch is as before', c.gs == '00:Locked' && /opens at 12 medal points \(you have 11\)/.test(c.txt) && c.gpic && c.gfit && c.sw == '11:Slate: on' && c.pts == '11', [c.gs, c.sw, c.pts, c.gfit]);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.waitForTimeout(300); await p.click('[data-gp=gm-gard]'); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the shut switch does nothing and writes nothing', !r.gardOn && r.rec.tr === 1 && (await raw(p)) == OLD, [r.gardOn, r.rec.tr]);
 await p.keyboard.press('6'); await p.keyboard.press('0'); await p.waitForTimeout(150); ok('other digits close nothing and turn nothing', (await H('return g.helpOpen && g.helpTab == 3')) === true);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Escape closes the card first and the game stays open', !(await hasCard(p)) && (await p.evaluate(app+'.state.game')) == 'gems');
 await p.keyboard.press('3'); await p.waitForTimeout(200); ok('a digit on the start screen opens nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // a striped gem clears its row: the beam, the gold Gem Collector medal, the twelfth point, the Garden Tray
 const t0 = await tix(); await p.keyboard.press(' '); await p.waitForTimeout(250);
 { const m = row3(), sp = zero(); sp[7][0] = 1; await setB(H, m, {sp, score:0}); r = await H('return g'); ok('the test board has nothing lined up', r.hits == 0 && r.st == 'play', [r.hits, r.st]); }
 ok('the swap lines up three with the striped gem', (await H('return h.swap([2,6],[2,7])')) === true);
 let beam = null; for (let i=0;i<20;i++) { await p.waitForTimeout(40); r = await H('return g'); if (r.beams.length) { beam = r.beams; break; } }
 ok('a beam runs along the row of the striped gem', beam && beam.length == 1 && beam[0].join() == '0,7,1', beam);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 let seen = await bans(p, H, 1500); await settle(p, H); seen = seen.concat(await bans(p, H, 600)); r = await H('return g');
 ok('the row of eight scored as ever (at least 160) and the arcade has the same score', r.score >= 160 && r.score == (await live()), [r.score, await live()]);
 ok('GOLD MEDAL: GEM COLLECTOR and NEW TRAY: GARDEN are said', ['GOLD MEDAL: GEM COLLECTOR', 'NEW TRAY: GARDEN'].every(s => seen.includes(s)), seen);
 ok('twelve points, the Garden Tray is on and written at once, the beam is gone', r.mpts == 12 && r.gardOpen && r.gardOn && r.tray5 && !r.trayOn && r.rec.tr === 2 && JSON.parse(await raw(p)).tr === 2 && r.trayNm == 'Garden' && r.trayNew && !r.beams.length, [r.mpts, r.gardOn, r.trayOn, r.rec.tr, r.trayNm, r.beams]);
 ok('the record file has the same keys as before', Object.keys(JSON.parse(await raw(p))).sort().join() == Object.keys(JSON.parse(OLD)).sort().join(), await raw(p));
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // a column beam, and none with Animations off
 { const m = base(), sp = zero(); m[7][0] = 2; m[7][1] = 2; m[6][2] = 2; sp[6][2] = 2; await setB(H, m, {sp}); await H('return h.swap([2,6],[2,7])'); beam = null; for (let i=0;i<20;i++) { await p.waitForTimeout(40); r = await H('return g'); if (r.beams.length) { beam = r.beams; break; } }
   ok('a gem striped up and down sends its beam along the column it lands in', beam && beam[0].join() == '2,7,2', beam); await settle(p, H); }
 await p.evaluate(() => { window.Arcade.lowFx = true; });
 { const m = row3(), sp = zero(); sp[7][0] = 1; await setB(H, m, {sp}); const s0 = (await H('return g.score')); await H('return h.swap([2,6],[2,7])'); let any = false; for (let i=0;i<14;i++) { await p.waitForTimeout(40); r = await H('return g'); if (r.beams.length || r.bursts) any = true; } await settle(p, H); r = await H('return g');
   ok('Animations off: no beam, the row still clears', !any && r.score >= s0 + 160, [any, r.score, s0]); }
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // a rainbow ring: the ring of colours, and it counts as a swap you still have
 { const m = base(), sp = zero(); sp[3][3] = 3; await setB(H, m, {sp}); const kind = m[3][4], s0 = await H('return g.score'); r = await H('return g');
   ok('a tray with no swap but a rainbow ring is not out of swaps', r.move === null && r.canGo === true && r.ringMove && r.ringMove.join() == '3,3,4,3', [r.move, r.canGo, r.ringMove]);
   await H('h.set({anim:.05}); return 1'); await p.waitForTimeout(700); r = await H('return g'); ok('so the tray is not dealt fresh and the ring stays', r.sp[3][3] == 3 && ![r.ban].concat(r.banQ).some(s => /FRESH/.test(s || '')) && r.k.join() == m.join(), [r.sp[3][3], r.ban, r.banQ]);
   await H('h.set({idle:7.2}); return 1'); await p.waitForTimeout(200); r = await H('return g'); ok('after seven quiet seconds the ring and its neighbour nod', r.hint && r.hint.join() == '3,3,4,3', r.hint);
   ok('the ring swaps', (await H('return h.swap([3,3],[4,3])')) === true); r = await H('return g'); ok('a ring of colours opens where it went (12 or 13 gems of that kind and the ring: 40 each)', r.bursts == 1 && r.score >= s0 + 13*40, [r.bursts, r.score, s0, kind]);
   await p.waitForTimeout(180); if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); await settle(p, H); await p.waitForTimeout(500); r = await H('return g'); ok('the ring of colours is gone again', r.bursts == 0, r.bursts); }
 // a fresh tray keeps the special gems
 { const m = base(), sp = zero(); sp[1][1] = 2; sp[5][6] = 1; await setB(H, m, {sp}); r = await H('return g'); ok('a tray with no swap and no ring', r.move === null && r.canGo === false, [r.move, r.canGo]);
   await H('h.set({anim:.05}); return 1'); const sn = await bans(p, H, 900); r = await H('return g');
   ok('is dealt fresh, says so, and both striped gems are where they were, with nothing lined up', sn.includes('NO SWAPS LEFT: FRESH GEMS') && r.sp[1][1] == 2 && r.k[1][1] == m[1][1] && r.sp[5][6] == 1 && r.k[5][6] == m[5][6] && r.sp.flat().filter(v => v).length == 2 && r.hits == 0 && r.k.join() != m.join(), [sn, r.sp[1][1], r.sp[5][6], r.hits]);
   let good = 0; for (let i=0;i<40;i++) { await setB(H, m, {sp}); await H('h.fresh(); return 1'); r = await H('return g'); if (r.hits == 0 && r.sp[1][1] == 2 && r.sp[5][6] == 1 && r.k[1][1] == m[1][1] && r.sp.flat().filter(v => v).length == 2) good++; } ok('forty fresh trays: the special gems always stay and nothing is ever lined up', good == 40, good); }
 const sv = JSON.parse(await H('return JSON.stringify(h.snap())')); ok('the snapshot has the same ten fields', Object.keys(sv).sort().join() == 'B,bc,gm,level,moves,score,spn,sw,target,v', Object.keys(sv));
 // the end screen line, then the switches
 await setB(H, base(), {moves:0, anim:.05}); await p.waitForTimeout(1500); await quizOff(p, H); await p.waitForTimeout(900); r = await H('return g');
 ok('the game ends as before; the end screen names the medal and the Garden Tray', r.st == 'over' && r.mode == 'c' && r.newMdN == 1 && r.newMd == 'Gold medal: Gem Collector' && r.trayNew && r.trayNm == 'Garden', [r.st, r.newMdN, r.newMd, r.trayNew, r.trayNm]);
 await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 ok('the medal and the tray pay nothing by themselves', (await tix()) >= t0, [t0, await tix()]);
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('4'); await p.waitForTimeout(300); c = await card(p);
 ok('the Medals page: twelve points, Garden on, Slate off, and it fits', c && c.pts == '12' && c.gs == '11:Garden: on' && c.sw == '10:Slate: off' && c.sh <= c.ch + 1 && c.okVis && c.gfit && !c.bad, c && [c.pts, c.gs, c.sw, c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.click('[data-gp=gm-gard]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('a click switches the Garden Tray off: the first tray again', c.gs == '10:Garden: off' && c.sw == '10:Slate: off' && !r.gardOn && !r.trayOn && r.rec.tr === 0, [c.gs, c.sw, r.rec.tr]);
 await p.waitForTimeout(400); for (let i=0;i<7;i++) await p.keyboard.press('Tab'); c = await card(p); ok('Tab reaches the Garden switch after the five tabs and the Slate one', c.foc == 'gm-gard' && c.nGo == 8, [c.foc, c.nGo]);
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('Enter switches it on and the ring stays on it', c.gs == '11:Garden: on' && c.foc == 'gm-gard' && r.gardOn && r.rec.tr === 2, [c.gs, c.foc, r.rec.tr]);
 await p.waitForTimeout(400); await p.click('[data-gp=gm-tray]'); await p.waitForTimeout(250); c = await card(p); r = await H('return g'); ok('the Slate switch takes over: only one tray is on', c.sw == '11:Slate: on' && c.gs == '10:Garden: off' && r.trayOn && !r.gardOn && r.rec.tr === 1, [c.sw, c.gs, r.rec.tr]);
 await p.waitForTimeout(400); await p.click('[data-gp=gm-gard]'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 // a new game, save and reload
 await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); ok('Space starts a new Gem Match as before on the Garden Tray', r.mode == 'c' && r.st == 'play' && r.moves >= 30 && r.level == 1 && r.target == 2500 && r.score == 0 && !r.trayNew && r.gardOn, [r.st, r.moves, r.gardOn]);
 await setB(H, row3()); await H('return h.swap([2,6],[2,7])'); await settle(p, H); r = await H('return g'); const sc1 = r.score; ok('a plain three sends no beam', sc1 >= 60 && !r.beams.length, [sc1, r.beams]); await p.waitForTimeout(1200);
 await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 ok('after a reload the saved game waits, the Garden Tray is still on and nothing is announced again', r.st == 'ready' && r.skip && r.score == sc1 && r.mpts == 12 && r.gardOn && r.tray5 && r.rec.tr === 2 && !r.ban && !r.banQ.length && !r.bad2, [r.st, r.skip, r.score, sc1, r.gardOn, r.ban]);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space continues it', r.st == 'play' && r.score == sc1 && !r.skip, [r.st, r.score]);
 // Gem Orders keep their own tray and their own rules; a ring counts there too
 await setB(H, base(), {moves:0, anim:.05}); await p.waitForTimeout(1500); await quizOff(p, H); await p.waitForTimeout(900); await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove()));
 ok('order 1 starts', (await H('return h.order(0)')) === true); { const sp = zero(); sp[2][2] = 3; await setB(H, base(), {sp}); await H('h.set({anim:.05}); return 1'); await p.waitForTimeout(600); r = await H('return g'); ok('in an order a ring also keeps the tray', r.mode == 'o' && r.st == 'play' && r.sp[2][2] == 3 && !/FRESH/.test([r.ban].concat(r.banQ).join()), [r.st, r.sp[2][2], r.ban]); }
 // TODAY'S ORDER
 await H('h.leave(); return 1'); await p.waitForTimeout(500); await H('h.set({day:20270105}); return 1'); r = await H('return g');
 ok('with ten orders filled today\'s order is open; the date gives the order', r.dayOpen && r.DAY_NEED == 3 && r.dayNo == 20270105 && r.dToday.key == 20270105 && !r.daily, [r.dayOpen, r.dayNo, r.dToday]);
 { const res = await H(`const out = {bad:[], tis:{}, same:0, diff:0}; let prev = ''; for (let d=0; d<400; d++) { const key = 20270101 + d, o = h.dailyOf(key), o2 = h.dailyOf(key), ks = Object.keys(o.need), js = JSON.stringify(o); if (js == JSON.stringify(o2)) out.same++; if (js.replace(/"key":\d+/, '') != prev) out.diff++; prev = js.replace(/"key":\d+/, '');
     out.tis[o.ti] = 1; const t = g.DT[o.ti], gem = ks.filter(k => k != 'sp'); if (!t || o.m != t.m || o.a != t.a || o.b != t.b || !(o.a < o.b && o.b < o.m) || ks.length < 1 || ks.length > 3 || gem.length != t.c.length || new Set(gem).size != gem.length || gem.some(k => !(+k >= 0 && +k <= 5) || !(o.need[k] >= 8 && o.need[k] <= 16)) || (gem.includes('5') != !!o.six) || ((o.need.sp || 0) != (t.sp || 0))) out.bad.push(key); } out.n = Object.keys(out.tis).length; return out;`);
   ok('400 days of orders: each one the same when asked twice, 1 to 3 things on the slip, a heart only with the heart gem in play, limits from the table, all nine shapes come up', res.same == 400 && !res.bad.length && res.n == 9 && res.diff > 300, res); }
 const TD = (await H('return g.dToday')), recB = JSON.parse(await raw(p)), liveB = await live(), tixB = await tix();
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('5'); await p.waitForTimeout(300); c = await card(p); r = await H('return g');
 ok('the card has five tabs on one line that all fit; 5 turns to Today, and the page fits', c && r.helpTab == 4 && c.nTab == 5 && c.tabTops == 1 && c.tabFit && c.tabIn && c.sh <= c.ch + 1 && c.okVis && !c.bad, c && [r.helpTab, c.nTab, c.tabTops, c.tabFit, c.tabIn, c.sh, c.ch, c.bad]);
 ok('the page shows the slip of the day, its moves, no stars yet and an open button', c.dkey == 20270105 && c.dneed == Object.keys(TD.need).map(k => k + ':' + TD.need[k]).join() && c.dm == TD.m && c.dstars == '0' && c.dgo == '1:Play today\'s order' && !c.dnote && c.drec == 'dn:0,d3:0' && c.txt.includes('Today you have ' + TD.m + ' moves') && c.txt.includes('3 stars for ' + TD.a + ' moves or fewer'), [c.dkey, c.dneed, c.dm, c.dstars, c.dgo, c.dnote, c.drec]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 { const seenT = []; for (let i=0;i<8;i++) { await p.keyboard.press('Tab'); seenT.push((await card(p)).foc); } ok('Tab goes round the five tabs, the play button and Got it', seenT.join() == 'gm-tab0,gm-tab1,gm-tab2,gm-tab3,gm-tab4,gm-dgo,gm-ok,gm-tab0', seenT); }
 await p.waitForTimeout(300); await p.click('[data-gp=gm-dgo]'); await p.waitForTimeout(300); r = await H('return g');
 ok('the button starts it: the order of the day with its own moves, on the orders tray', !(await hasCard(p)) && r.daily && r.mode == 'o' && r.st == 'play' && r.moves == TD.m && r.level == (TD.six ? 3 : 1) && r.score == 0 && r.left == Object.keys(TD.need).reduce((a, k) => a + TD.need[k], 0), [r.daily, r.mode, r.st, r.moves, r.left]);
 ok('starting it only counts a try (dg)', Object.keys(JSON.parse(await raw(p))).sort().join() == Object.keys(recB).concat('dg').sort().join() && JSON.parse(await raw(p)).dg == 1, await raw(p));
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 const fillDay = async mv => { const ogN = {}; for (const k of Object.keys(TD.need)) if (k != 'sp') ogN[k] = TD.need[k]; await setB(H, row3(), Object.assign({og:ogN, oMade:TD.need.sp || 0}, mv == null ? {} : {moves:mv})); await H('return h.swap([2,6],[2,7])'); await settle(p, H); await p.waitForTimeout(200); return H('return g'); };
 r = await fillDay(); let rc2 = JSON.parse(await raw(p));
 ok('filled in one move: three stars, written for the day (dd, ds, dn, d3)', r.st == 'over' && r.daily && r.oRes && r.oRes.won && r.oRes.stars == 3 && r.oRes.day == 1 && rc2.dd == 20270105 && rc2.ds == 3 && rc2.dn == 1 && rc2.d3 == 1 && r.dStars == 3, [r.st, r.oRes, rc2.dd, rc2.ds, rc2.dn, rc2.d3]);
 ok('it leaves the order stars, the medals, the score, the tickets and the saved game alone', JSON.stringify(rc2.od) == JSON.stringify(recB.od) && rc2.ow == recB.ow && rc2.og == recB.og && rc2.bs == recB.bs && rc2.gm == recB.gm && r.mpts == 12 && (await live()) == liveB && (await tix()) == tixB && (await H('return h.snap()')) === null && !/MEDAL|TRAY|LOOK/.test([r.ban].concat(r.banQ).join()), [rc2.od, rc2.ow, rc2.gm, recB.gm, r.mpts, await live(), liveB, await tix(), tixB]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); ok('Space plays it again', r.daily && r.st == 'play' && r.moves == TD.m, [r.daily, r.st, r.moves]);
 await setB(H, row3(), {moves:1}); await H('return h.swap([2,6],[2,7])'); await settle(p, H); await p.waitForTimeout(200); r = await H('return g'); rc2 = JSON.parse(await raw(p));
 ok('a try that runs out of moves lowers nothing', r.st == 'over' && r.oRes && !r.oRes.won && r.oRes.miss && rc2.ds == 3 && rc2.dn == 1 && rc2.d3 == 1 && rc2.dd == 20270105, [r.st, r.oRes, rc2.ds, rc2.dn]);
 await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(300); r = await fillDay(1); rc2 = JSON.parse(await raw(p));
 ok('a one-star finish on the same day lowers nothing and counts no second day', r.oRes && r.oRes.won && r.oRes.stars == 1 && r.oRes.was == 3 && rc2.ds == 3 && rc2.dn == 1 && rc2.d3 == 1, [r.oRes, rc2.ds, rc2.dn, rc2.d3]);
 await p.waitForTimeout(900); await H('h.set({day:20270106}); return 1'); r = await H('return g'); ok('the next day: a new date, no stars yet', r.dayNo == 20270106 && r.dStars == 0 && r.dToday.key == 20270106, [r.dayNo, r.dStars]);
 await p.keyboard.press(' '); await p.waitForTimeout(300); r = await H('return g'); const TD2 = r.dToday; ok('Space now starts the new day\'s order', r.daily && r.st == 'play' && r.moves == TD2.m, [r.st, r.moves, TD2.m]);
 { const ogN = {}; for (const k of Object.keys(TD2.need)) if (k != 'sp') ogN[k] = TD2.need[k]; await setB(H, row3(), {og:ogN, oMade:TD2.need.sp || 0, moves:1}); await H('return h.swap([2,6],[2,7])'); await settle(p, H); await p.waitForTimeout(200); } r = await H('return g'); rc2 = JSON.parse(await raw(p));
 ok('one star on the second day: two days filled, still one three-star day', r.oRes && r.oRes.won && r.oRes.stars == 1 && rc2.dd == 20270106 && rc2.ds == 1 && rc2.dn == 2 && rc2.d3 == 1, [r.oRes, rc2.dd, rc2.ds, rc2.dn, rc2.d3]);
 await p.waitForTimeout(900); await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('5'); await p.waitForTimeout(300); c = await card(p);
 ok('the page: one star today, the days, Play it again, Back to Gem Match', c && c.dstars == '1' && c.drec == 'dn:2,d3:1' && c.dgo == '1:Play it again' && /Back to Gem Match/.test(c.txt) && c.sh <= c.ch + 1, c && [c.dstars, c.drec, c.dgo, c.sh, c.ch]);
 await p.waitForTimeout(300); await p.click('[data-gp=gm-classic]'); await p.waitForTimeout(500); r = await H('return g'); ok('Back to Gem Match leaves it', r.mode == 'c' && !r.daily && r.st == 'ready', [r.mode, r.daily, r.st]);
 // shut until three orders are filled; the banner when the third is
 await H('h.set({rec:{od:[1,1,0,0,0,0,0,0,0,0]}, quiet:1}); return 1'); r = await H('return g'); ok('with two orders filled it is shut and cannot start', !r.dayOpen && (await H('return h.day()')) === false && (await H('return g.mode')) == 'c', [r.dayOpen]);
 await p.keyboard.press('h'); await p.waitForTimeout(450); await p.keyboard.press('5'); await p.waitForTimeout(300); c = await card(p); ok('the page says what is needed', c && c.dgo == '0:Play it again' && /Fill 3 Gem Orders first \(you have filled 2\)/.test(c.dnote) && c.sh <= c.ch + 1, c && [c.dgo, c.dnote, c.sh, c.ch]);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('order 3 starts', (await H('return h.order(2)')) === true); await setB(H, row3(), {og:{3:18}}); await H('return h.swap([2,6],[2,7])'); const sn3 = await bans(p, H, 900); r = await H('return g');
 ok('filling the third order opens it and says NEW: TODAY\'S ORDER', r.oRes && r.oRes.won && r.dayOpen && sn3.includes('NEW: TODAY\'S ORDER'), [r.oRes, r.dayOpen, sn3]);
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // a phone; an old record file that already has twelve points
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 const OLD2 = JSON.stringify({bs:21000, bl:4, bc:5, gm:2600, sp:9, g:5, od:[3,3,3,2,2,1,1,1,1,1], rb:1200, rc:3, tr:1});
 await q.evaluate(s => localStorage.setItem('wl-gems-rec', s), OLD2);
 await open(q, M.app); r = await HM('return g'); ok('phone: an old record with 12 or more points opens the Garden Tray but leaves the Slate Tray on, announces nothing, writes nothing', r.mpts >= 12 && r.gardOpen && !r.gardOn && r.trayOn && !r.ban && !r.banQ.length && (await raw(q)) == OLD2, [r.mpts, r.gardOpen, r.gardOn, r.trayOn, await raw(q)]);
 B = await box(q); await q.touchscreen.tap(...at(B, 240, 388)); await q.waitForTimeout(500); await q.tap('[data-gp=gm-tab3]'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Medals page fits the screen with both tray rows', c && c.gs == '10:Garden: off' && c.sw == '11:Slate: on' && c.l >= -1 && c.r <= c.iw + 1 && c.t >= -1 && c.b <= c.ih + 1 && c.sh <= c.ch + 1 && c.gfit, c && [c.gs, c.sw, c.l, c.r, c.t, c.b, c.ih, c.sh, c.ch]);
 await q.tap('[data-gp=gm-gard]'); await q.waitForTimeout(400); c = await card(q); r = await HM('return g'); ok('phone: a tap puts the Garden Tray on', c && c.gs == '11:Garden: on' && c.sw == '10:Slate: off' && r.gardOn && JSON.parse(await raw(q)).tr === 2, [c && c.gs, r.gardOn]);
 if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
 await q.tap('[data-gp=gm-ok]'); await q.waitForTimeout(300); await q.touchscreen.tap(...at(B, 240, 120)); await q.waitForTimeout(300); { const m = row3(), sp = zero(); sp[7][0] = 1; await setB(HM, m, {sp}); await HM('return h.swap([2,6],[2,7])'); await settle(q, HM); } r = await HM('return g');
 ok('phone: the game plays on the Garden Tray and no medal or tray is said', r.st == 'play' && r.score >= 160 && r.gardOn && !/MEDAL|TRAY/.test([r.ban].concat(r.banQ).join()), [r.st, r.score, r.ban]);
 await q.waitForTimeout(500); if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
 await setB(HM, base(), {moves:0, anim:.05}); await q.waitForTimeout(1500); await quizOff(q, HM); await q.waitForTimeout(900); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); await q.waitForTimeout(400);
 await q.touchscreen.tap(...at(B, 240, 388)); await q.waitForTimeout(500); await q.tap('[data-gp=gm-tab4]'); await q.waitForTimeout(500); c = await card(q);
 ok('phone: the Today page fits the screen, five tabs on one line', c && c.nTab == 5 && c.tabTops == 1 && c.tabFit && c.tabIn && c.l >= -1 && c.r <= c.iw + 1 && c.t >= -1 && c.b <= c.ih + 1 && c.sh <= c.ch + 1 && /^1:/.test(c.dgo), c && [c.nTab, c.tabTops, c.tabFit, c.tabIn, c.l, c.r, c.t, c.b, c.ih, c.sh, c.ch, c.dgo]);
 if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
 await q.tap('[data-gp=gm-dgo]'); await q.waitForTimeout(400); r = await HM('return g'); ok('phone: a tap starts today\'s order', r.daily && r.mode == 'o' && r.st == 'play' && r.moves == r.dToday.m, [r.daily, r.st, r.moves]);
 await q.touchscreen.tap(...at(B, 60, 28)); await q.waitForTimeout(300); r = await HM('return g'); ok('phone: End order leaves it at once before a move is made', r.mode == 'c' && !r.daily, [r.mode, r.daily]);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
