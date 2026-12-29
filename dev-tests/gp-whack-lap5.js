// Games Polish, lap 5: Whack-a-Gopher (48l). The Daily Dig (a fifth game: one layout a day, a lamp gopher that takes two bonks, three stars, own records),
// Leave on a paused Rush, patch, parade or dig (asks twice, counts nothing; the normal game has none), field notes that wait their turn,
// and that the points, the old record file and the saved game are as before.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.whack, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2], W = ms => p.waitForTimeout(ms);
 const open = async (q, a) => { await q.evaluate(a+`.open('whack')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; });
 const clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=wk-card]'); if (!c) return null; const k = c.firstChild, ae = document.activeElement, tb = [...c.querySelectorAll('[data-tab]')], sr = c.querySelector('[data-gp=wk-dstars]');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, bad:/[^\x00-\x7F]/.test(k.textContent), tabs:tb.map(e => e.dataset.on).join(''), oneLine:tb.every(e => Math.abs(e.getBoundingClientRect().top - tb[0].getBoundingClientRect().top) < 1),
     pics:[...c.querySelectorAll('[data-gp=wk-dpics] [data-pic]')].map(e => e.dataset.pic + (e.querySelector('svg') ? '' : '!')).join(), stars:sr ? sr.dataset.n : null, drec:[...c.querySelectorAll('[data-drec]')].map(e => e.dataset.drec + '=' + e.textContent).join(),
     go:!!c.querySelector('[data-gp=wk-dgo]'), lock:!!c.querySelector('[data-gp=wk-dlock]'), busy:!!c.querySelector('[data-gp=wk-dbusy]'),
     foc:ae && c.contains(ae) ? (ae.dataset.tab != null ? 'tab' + ae.dataset.tab : ae.dataset.gp || '?') : ''}; });
 const quiet = q => q.evaluate(() => { try { const Q = window.WLQ; localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(i => i[1]))); } catch(e) {} document.querySelectorAll('.wlq-ov').forEach(o => o.remove()); });
 const saved = (q, a) => q.evaluate(`JSON.stringify((${a}.P.saves||{})['whack'] || null)`);
 const money = (q, a) => q.evaluate(`JSON.stringify([${a}.P.tickets, ${a}.P.earned])`);
 const recLS = q => q.evaluate(() => localStorage.getItem('wl-whack-rec'));
 const scrn = q => q.evaluate(() => { const w = document.querySelector('[data-gp=wk-wrap]').getBoundingClientRect(), s = document.querySelector('[data-gp=wk-scr]'); if (!s) return null; const sr = s.querySelector('[data-gp=wk-dstars]');
   const inb = x => { const r = x.getBoundingClientRect(); return r.left >= w.left - .5 && r.right <= w.right + .5 && r.top >= w.top - .5 && r.bottom <= w.bottom + .5; };
   return {txt:s.textContent, n:s.querySelectorAll('button').length, btns:[...s.querySelectorAll('button')].map(x => x.textContent + (x.dataset.locked ? '*' : '')).join('|'), in:[...s.querySelectorAll('button')].every(inb) && [...s.children].every(inb), stars:sr ? sr.dataset.n : null, starSvg:sr ? sr.querySelectorAll('svg').length : 0, bad:/[^\x00-\x7F\u00b7]/.test(s.textContent)}; });
 const pz = q => q.evaluate(() => { const o = document.querySelector('[data-gp=wk-pause]'); if (!o) return null; const w = document.querySelector('[data-gp=wk-wrap]').getBoundingClientRect(), l = o.querySelector('[data-gp=wk-leave]'), r = l && l.getBoundingClientRect(); return {txt:o.textContent, leave:l ? l.textContent : null, in:!r || (r.left >= w.left && r.right <= w.right && r.bottom <= w.bottom), h:r ? r.height : 0}; });
 const calm = 'h.set({spawnT:1e9, tankT:1e9});';
 const src = fs.readFileSync('games-new.js', 'utf8'), blk = src.slice(src.indexOf("A.register('whack'"), src.indexOf('\n}});\n', src.indexOf("A.register('whack'")));
 ok('no emoji or symbol characters in the Whack-a-Gopher code', !/[^\x00-\x7F]/.test(blk), (blk.match(/[^\x00-\x7F]/g) || []).slice(0, 5));
 ok('the Daily Dig code never calls the score, over, stat or edu hooks', (() => { const a = blk.indexOf('const DN = '), z = blk.indexOf('let inRush = '), a2 = blk.indexOf('const digOpen = '), z2 = blk.indexOf('const offK = '); return a > 0 && z > a && a2 > 0 && z2 > a2 && !/api\.|stat\(/.test(blk.slice(a, z) + blk.slice(a2, z2)); })());
 ok('the leave code never calls them either and moves no record', (() => { const a = blk.indexOf('const leave = '), z = blk.indexOf('const unpause = '); const e = blk.slice(a, z); return a > 0 && z > a && !/api\.|stat\(|REC\.|recSave/.test(e); })());
 // ---- an old record file (lap 4 fields only) loads unchanged ----
 const OLD = {g:5,lv:6,sc:900,cb:12,k:1,t:2,mal:'gold',rb:300,rg:2,pb:31,pg:3,pc:1,qb:16,qg:2,qw:4};
 await quiet(p); await p.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), OLD);
 await open(p, app); await quiet(p);
 let B = await box(p), r = await H('return g'), c, s = await scrn(p), z;
 ok('an old record file loads unchanged and is not rewritten on opening', JSON.stringify(r.rec) == JSON.stringify(OLD) && (await recLS(p)) == JSON.stringify(OLD) && !r.recBad, r.rec);
 ok('the dig is open after a parade; 45 visitors, 64 points at most, stars at 32, 48 and 58', r.digOpen && r.DN == 45 && r.DMAX == 64 && r.DSTAR.join() == '32,48,58' && /^\d{4}-\d\d-\d\d$/.test(r.dayKey), {o:r.digOpen, DN:r.DN, DMAX:r.DMAX, DSTAR:r.DSTAR, k:r.dayKey});
 ok('start screen: six buttons, the sixth is Daily Dig, all inside the board', s && s.n == 6 && /\|Daily Dig$/.test(s.btns) && s.in && !s.bad, s);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // ---- the plan: the same all day, another one on another day, never two in one hole ----
 const P = await H('const a = h.plan("2026-12-28"), b2 = h.plan("2026-12-28"), c2 = h.plan("2026-12-29"); return {a, same:JSON.stringify(a) == JSON.stringify(b2), diff:JSON.stringify(a) != JSON.stringify(c2), c2}');
 const cnt = pl => pl.reduce((o, v) => { o[v.k] = (o[v.k] || 0) + 1; return o; }, {});
 const clash = pl => { const free = Array(9).fill(-1); let bad = 0, up = 0; pl.forEach(v => { if (v.t < free[v.h]) bad++; free[v.h] = v.t + v.ttl; up = Math.max(up, pl.filter(w => w.t <= v.t && w.t + w.ttl > v.t).length); }); return {bad, up}; };
 ok('one date always gives the same plan, another date another', P.same && P.diff && P.a.length == 45);
 ok('25 gophers, 5 gold, 6 lamp gophers, 9 bunnies on both days', [P.a, P.c2].every(pl => { const k = cnt(pl); return k.normal == 25 && k.gold == 5 && k.miner == 6 && k.bunny == 9; }), [cnt(P.a), cnt(P.c2)]);
 z = [clash(P.a), clash(P.c2)]; ok('no visitor comes up in a hole that is still taken; at most 5 are up at once', z.every(e => e.bad == 0 && e.up <= 5), z);
 ok('times rise, all holes 0 to 8, a whole dig lasts under 40 seconds', P.a.every((v, n) => v.h >= 0 && v.h <= 8 && (!n || v.t >= P.a[n - 1].t)) && P.a[44].t + P.a[44].ttl < 40 && P.a[44].t > 15, P.a[44]);
 // ---- the card: five tabs, the Daily page ----
 await p.keyboard.press('h'); await W(250); c = await card(p);
 ok('How to play: five tabs on one line, it fits', c && c.tabs == '10000' && c.oneLine && c.sh <= c.ch + 1 && c.sw <= c.cw + 1, c && {tabs:c.tabs, one:c.oneLine, sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw});
 await p.click('[data-tab="4"]'); await W(250); c = await card(p);
 ok('the Daily page: four drawn pictures, no star yet, four records, a Play button', c && c.tabs == '00001' && c.pics == 'normal,gold,miner,bunny' && c.stars == '0' && c.drec == 'db=0,dh=0,dg=0,dt=0' && c.go && !c.lock && !c.busy, c && {tabs:c.tabs, pics:c.pics, stars:c.stars, drec:c.drec, go:c.go});
 ok('the Daily page fits, plain text, says what it is and that it pays nothing', c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.bad && c.oneLine && /laid out new every day/.test(c.txt) && /Lamp gopher: two bonks, 4 points\./.test(c.txt) && /One star at 32 points, two at 48, three at 58\./.test(c.txt) && /It pays no tickets and is not saved/.test(c.txt), {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, t:c.txt});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 const walk = []; for (let n = 0; n < 8; n++) { await p.keyboard.press('Tab'); walk.push((await card(p)).foc); }
 ok('Tab stays in the card: five tabs, Play and Got it', [...new Set(walk)].sort().join() == 'tab0,tab1,tab2,tab3,tab4,wk-dgo,wk-ok', walk);
 await p.keyboard.press('Escape'); await W(200); r = await H('return g'); ok('Escape leaves the card first', !r.card && r.scr && !r.run);
 // ---- the dig itself ----
 const m0 = await money(p, app);
 await p.keyboard.press('d'); await W(350); r = await H('return g');
 ok('D starts the Daily Dig: its own mode, today\'s plan, no powers, the corner names the first star', r.run && r.mode == 'daily' && r.inRush && r.day && r.digKey == r.dayKey && r.plan.length == 45 && r.corner == '1 STAR AT 32' && r.left == 45 && r.st.score == 0 && /DAILY DIG/.test(r.msg), {m:r.mode, c:r.corner, left:r.left, msg:r.msg});
 ok('today\'s plan is the plan of today\'s date', JSON.stringify(r.plan) == JSON.stringify(await H('return h.plan(g.dayKey)')));
 ok('the dig is never the saved game', (await H('return h.snapNow()')) == null);
 z = await p.evaluate(() => ({ab:getComputedStyle(document.querySelector('[data-ab=quake]').parentNode).display, line:(document.querySelector('[data-gp=wk-pline]') || {}).textContent, lan:document.querySelectorAll('[data-gp=wk-field] rect[fill="#f6d266"]').length}));
 ok('no power buttons, a line about lamp gophers, four drawn lanterns in the field', z.ab == 'none' && /Lamp gophers take two bonks/.test(z.line) && z.lan == 4, z);
 // a lamp gopher: two bonks for 4
 await H('h.set({dT:-1e6}); h.show(4, "miner"); return 1'); r = await H('return g'); const lampLit = await p.evaluate(() => document.querySelector('[data-hole="4"] circle[fill="#fff6d0"]') != null);
 ok('a lamp gopher comes up with 2 bonks to go and a lit lamp', r.holes[4].up && r.holes[4].type == 'miner' && r.holes[4].hp == 2 && r.holes[4].tag == 'LAMP' && lampLit, r.holes[4]);
 if (shot) { await H('h.show(0, "normal"); h.show(2, "bunny"); h.show(7, "gold"); h.set({ttl:9}); return 1'); await W(300); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); await H('h.set({clear:1}); h.show(4, "miner"); return 1'); }
 await H('h.hit(4); return 1'); r = await H('return g'); const lampOut = await p.evaluate(() => document.querySelector('[data-hole="4"] circle[fill="#6b5a4a"]') != null);
 ok('the first bonk puts the lamp out and pays nothing yet', r.holes[4].up && r.holes[4].hp == 1 && r.holes[4].tag == '1 MORE' && r.st.score == 0 && lampOut, {h:r.holes[4], s:r.st.score});
 await H('h.hit(4); return 1'); r = await H('return g'); ok('the second bonk pays 4', !r.holes[4].up && r.st.score == 4 && r.pops.includes('+4'), {s:r.st.score, pops:r.pops});
 await H('h.show(1, "normal"); h.hit(1); h.show(2, "gold"); h.hit(2); return 1'); r = await H('return g'); ok('a gopher pays 1 and a gold one 3 (flat, no multiplier)', r.st.score == 8 && !/COMBO|x1/.test(r.corner), {s:r.st.score, c:r.corner});
 await H('h.show(3, "bunny"); h.hit(3); return 1'); r = await H('return g'); ok('a bonked bunny costs no points: the mallet rests for 1 second', r.st.score == 8 && r.pBump == 1 && r.restT > .8 && !r.holes[3].up, {s:r.st.score, b:r.pBump, rest:r.restT});
 await H('h.show(5, "normal"); h.hit(5); return 1'); r = await H('return g'); ok('nothing can be bonked while the mallet rests', r.st.score == 8 && r.holes[5].up, r.st.score);
 await H('h.set({restT:0, clear:1}); return 1');
 await p.keyboard.press('q'); await p.keyboard.press('1'); r = await H('return g'); ok('the power keys do nothing in a dig', JSON.stringify(r.st.charges) == JSON.stringify((await H('return g')).st.charges) && r.frozen <= 0);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await H('h.show(3, "normal"); return 1'); await p.keyboard.press(' '); r = await H('return g');
 ok('the arrow keys and Space bonk in a dig too', r.cur == 3 && r.st.score == 9 && !r.holes[3].up, {cur:r.cur, s:r.st.score});
 // the whole plan, played through the hook: every gopher bonked, every bunny left alone
 await H('h.daily(); return 1'); await W(300); r = await H('return g'); const plan = r.plan; let seen = 0, wrongKind = 0;
 for (let n = 0; n < plan.length; n++) { const v = plan[n]; await H('h.set({dT:' + (v.t + .001) + '}); return 1'); await W(45); r = await H('return g'); const hh = r.holes[v.h];
   if (hh.up && hh.type == v.k) seen++; else wrongKind++;
   if (v.k != 'bunny') await H('h.hit(' + v.h + ');' + (v.k == 'miner' ? 'h.hit(' + v.h + ');' : '') + ' return 1');
   if (n == 20 && shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)}); }
 r = await H('return g');
 ok('all 45 visitors came up in their hole as planned', seen == 45 && wrongKind == 0, {seen, wrongKind});
 ok('every gopher bonked: 64 points, the corner says 3 STARS, the three star notes were said', r.st.score == 64 && r.corner == '3 STARS' && ['ONE STAR','TWO STARS','THREE STARS'].every(t => r.said.includes(t) || r.sayQ.includes(t)), {s:r.st.score, c:r.corner, said:r.said, q:r.sayQ});
 await H('h.set({ttl:0}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p);
 ok('DIG DONE: three drawn stars, the score of 64, three buttons, everything inside the board', !r.run && /DIG DONE/.test(s.txt) && /64 of 64 points/.test(s.txt) && /no bunny bumped/.test(s.txt) && s.stars == '3' && s.starSvg == 3 && /Three stars for today, new\./.test(s.txt) && /You hold all three stars of today\./.test(s.txt) && /pays no tickets/.test(s.txt) && s.n == 3 && s.in && !s.bad, s);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 z = JSON.parse(await recLS(p));
 ok('records: the day, 3 stars and 64 today, 1 day dug, 3 stars in all, 1 three-star day, best ever 64, 1 dig', z.dd == r.dayKey && z.ds == 3 && z.db == 64 && z.dg == 1 && z.dt == 3 && z.d3 == 1 && z.dh == 64 && z.dn == 1, z);
 ok('every old field of the record file is as it was', Object.keys(OLD).every(k => z[k] === OLD[k]), z);
 ok('the dig pays no tickets and is not saved', (await money(p, app)) == m0 && (await saved(p, app)) == 'null', [m0, await money(p, app), await saved(p, app)]);
 // a weaker dig the same day lowers nothing
 await W(750); await p.keyboard.press('d'); await W(350); r = await H('return g'); ok('D on the end screen digs again; the stars held are not said again', r.run && r.mode == 'daily' && r.dStar == 3, {m:r.mode, d:r.dStar});
 await H('h.set({dT:-1e6}); h.show(0, "normal"); h.hit(0); h.show(1, "bunny"); h.hit(1); h.setM({score:40}); h.set({restT:0}); return 1'); const saidW = (await H('return g')).said; await H('h.set({dI:45, clear:1}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p); z = JSON.parse(await recLS(p));
 ok('a weaker dig lowers nothing: 3 stars and 64 stay, still 1 day, 2 digs; no star note', !r.run && z.ds == 3 && z.db == 64 && z.dg == 1 && z.dt == 3 && z.d3 == 1 && z.dh == 64 && z.dn == 2 && s.stars == '1' && /1 bunny bumped/.test(s.txt) && /Best today: 64\./.test(s.txt) && !saidW.includes('ONE STAR'), {z, t:s.txt, said:saidW});
 // another day: today's values start again, the totals stay
 await H('h.setM({rec:{dd:"2020-01-01"}}); return 1'); await W(750);
 await p.keyboard.press('h'); await W(250); c = await card(p); ok('a new day: the Daily page shows no star and 0 for today, the totals stay', c && c.tabs == '00001' && c.stars == '0' && c.drec == 'db=0,dh=64,dg=1,dt=3', c && {tabs:c.tabs, stars:c.stars, drec:c.drec});
 await p.click('[data-gp=wk-dgo]'); await W(350); r = await H('return g'); ok('Play on the card starts the dig', r.run && r.mode == 'daily' && r.dStar == 0 && !r.card, r.mode);
 await H('h.set({dT:-1e6}); h.setM({score:47}); h.show(0, "normal"); h.hit(0); return 1'); await W(60); r = await H('return g');
 ok('48 points: TWO STARS is said (ONE STAR was passed over or waits), the corner names the third', r.st.score == 48 && (r.said.includes('TWO STARS') || r.sayQ.includes('TWO STARS')) && r.corner == '3 STARS AT 58', {said:r.said, q:r.sayQ, c:r.corner});
 await H('h.set({dI:45, clear:1}); return 1'); await W(1500); r = await H('return g'); s = await scrn(p); z = JSON.parse(await recLS(p));
 ok('the new day: 2 stars and 48 today, 2 days dug, 5 stars in all, best ever still 64', z.dd == r.dayKey && z.ds == 2 && z.db == 48 && z.dg == 2 && z.dt == 5 && z.d3 == 1 && z.dh == 64 && z.dn == 3 && s.stars == '2' && /Two stars for today, new\./.test(s.txt) && /Three stars at 58 points\./.test(s.txt), {z, t:s.txt});
 // ---- Leave on a paused side game ----
 await W(750); await p.keyboard.press('d'); await W(350); await H('h.set({dT:-1e6}); h.show(0, "normal"); h.hit(0); return 1'); const recA = await recLS(p);
 await p.keyboard.press('Enter'); await W(120); r = await H('return g'); z = await pz(p);
 ok('a paused dig: its points and a Leave button inside the board', r.paused && /Daily Dig . 1 point$/.test(z.txt.split('Click')[0]) && /Daily Dig/.test(z.txt) && z.leave == 'Leave this game (L)' && z.in && z.h >= 30, z);
 await p.keyboard.press('l'); r = await H('return g'); ok('L in the first 0.35 s does nothing', r.paused && r.run && r.sureAt == 0, r.sureAt);
 await W(450); await p.keyboard.press('l'); await W(60); r = await H('return g'); z = await pz(p);
 ok('L asks first: the button says press again, the game is still paused', r.paused && r.run && r.sureAt > 0 && z.leave == 'Press again to leave', z);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await W(3200); r = await H('return g'); z = await pz(p); ok('after 3 seconds the question is gone', r.paused && r.sureAt == 0 && z.leave == 'Leave this game (L)', z);
 await p.keyboard.press('l'); await W(60); await p.keyboard.press('l'); await W(200); r = await H('return g'); s = await scrn(p);
 ok('L twice leaves: DIG LEFT, nothing counted, no record moved, three buttons', !r.run && !r.paused && !r.pauseEl && r.lastEnd.left == 'daily' && /DIG LEFT/.test(s.txt) && /Nothing was counted and no record moved\./.test(s.txt) && s.btns == 'Daily Dig again|Normal game|How to play' && s.in && (await recLS(p)) == recA && (await money(p, app)) == m0, {s, l:r.lastEnd});
 await W(750); await p.keyboard.press('d'); await W(350); r = await H('return g'); ok('D on that screen digs again', r.run && r.mode == 'daily', r.mode);
 await p.keyboard.press('Enter'); await W(450); await p.keyboard.press('l'); await W(60); await p.keyboard.press(' '); await W(700); r = await H('return g');
 ok('Space goes on instead; the question is dropped', r.run && !r.paused && r.sureAt == 0, {p:r.paused, s:r.sureAt});
 await p.keyboard.press('Enter'); await W(450); await p.click('[data-gp=wk-leave]'); await W(80); await p.click('[data-gp=wk-leave]'); await W(200); r = await H('return g');
 ok('two clicks on the button leave too (the click does not go on with the game)', !r.run && r.lastEnd.left == 'daily' && (await recLS(p)) == recA, r.lastEnd);
 // Rush, patch and parade
 for (const [m, title, again, fld] of [['rush','RUSH LEFT','Rush again','rg'],['patch','PATCH LEFT','Bunny Patch again','pg'],['parade','PARADE LEFT','Gopher Parade again','qg']]) {
   await W(750); await H('h.' + m + '(); return 1'); await W(350); r = await H('return g'); const was = r.mode;
   await H(calm + 'h.set({wGap:1e9}); h.show(0, "normal"); h.hit(0); return 1'); await p.keyboard.press('Enter'); await W(450); z = await pz(p); await p.keyboard.press('l'); await W(60); await p.keyboard.press('l'); await W(200); r = await H('return g'); s = await scrn(p);
   ok(m + ': Leave on the pause, ' + title + ', ' + fld + ' not counted, the records as before', was == m && z.leave && !r.run && r.lastEnd.left == m && new RegExp(title).test(s.txt) && s.btns.startsWith(again + '|Normal game|') && s.in && (await recLS(p)) == recA && (await money(p, app)) == m0, {was, z, s, l:r.lastEnd}); }
 // the normal game has no Leave: it is the saved game
 await W(750); await p.click('[data-gp=wk-b1]'); await W(350); r = await H('return g');
 if (r.mode != 'normal' || !r.run) { await p.evaluate(() => { const x = [...document.querySelectorAll('[data-gp=wk-scr] button')].find(q => /Normal game|Start|Play again/.test(q.textContent)); if (x) x.click(); }); await W(350); }
 await H(calm + 'h.show(0, "normal"); h.hit(0); return 1'); await p.keyboard.press('Enter'); await W(450); z = await pz(p); await p.keyboard.press('l'); await p.keyboard.press('l'); await W(150); r = await H('return g');
 ok('the normal game: no Leave button, L does nothing, the pause stays', r.mode == 'normal' && r.run && r.paused && z.leave == null && r.st.score == 10, {m:r.mode, z, st:r.st});
 await p.keyboard.press('Enter'); await W(800);
 // ---- field notes wait their turn ----
 r = await H('return g'); const n0 = r.sayN;
 await H('h.set({sayMin:0}); h.set({say:"NOTE A"}); h.set({say:"NOTE B"}); h.set({say:"NOTE B"}); h.set({say:"NOTE A"}); h.set({say:"NOTE C"}); return 1'); r = await H('return g');
 ok('a second note waits instead of replacing the first; a note showing or waiting is not said twice', r.msg == 'NOTE A' && r.sayQ.join() == 'NOTE B,NOTE C' && r.sayN == n0 + 1, {msg:r.msg, q:r.sayQ});
 await W(1050); r = await H('return g'); ok('after 0.9 s the next note shows', r.msg == 'NOTE B' && r.sayQ.join() == 'NOTE C', {msg:r.msg, q:r.sayQ});
 await W(1000); r = await H('return g'); ok('then the third', r.msg == 'NOTE C' && !r.sayQ.length, {msg:r.msg, q:r.sayQ});
 await W(2500); z = await p.evaluate(() => getComputedStyle(document.querySelector('[data-gp=wk-msg]')).opacity); await H('h.set({say:"NOTE D"}); return 1'); r = await H('return g');
 ok('the last note fades; a note after a quiet time shows at once', +z < .5 && r.msg == 'NOTE D', {z, msg:r.msg});
 await W(1000); await H('h.set({sayMin:0, level:1, whacks:9, combo:14}); h.show(1, "normal"); h.hit(1); return 1'); r = await H('return g');
 ok('combo 15 and a new level in one bonk: the combo note shows and the level note waits (it used to wipe it out)', r.st.level == 2 && /^15 COMBO/.test(r.msg) && r.sayQ.length == 1 && /RED BOMBS|LEVEL 2/.test(r.sayQ[0]), {msg:r.msg, q:r.sayQ, st:r.st});
 await W(1050); r = await H('return g'); ok('the level note follows', /RED BOMBS|LEVEL 2/.test(r.msg), r.msg);
 // ---- the normal game's points are the old ones; it still saves and survives a reload ----
 await H(calm + 'h.set({level:4, lives:5, whacks:0, combo:0}); h.show(0, "normal"); const b0 = g.st.score; h.hit(0); return 1'); r = await H('return g'); const lvS = r.st.level, scS = r.st.score;
 const snap = await H('return h.snapNow()'); ok('the saved game has the old seven fields only', snap && Object.keys(snap).join() == 'level,score,lives,whacks,charges,shield,bestCombo', snap);
 await p.evaluate(app+'.closeAll()'); await W(600); const sv = JSON.parse(await saved(p, app)), recS = await recLS(p);
 ok('closing a normal game saves it with the old fields', sv && sv.level == lvS && sv.score == scS && Object.keys(sv).join() == 'level,score,lives,whacks,charges,shield,bestCombo', sv);
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g'); s = await scrn(p);
 ok('after a reload: WELCOME BACK, the old records and the dig records are there, the file is as it was', r.pend && /WELCOME BACK/.test(r.scrTxt) && r.rec.lv == 6 && r.rec.pb == 31 && r.rec.dh == 64 && r.rec.dt == 5 && r.rec.dg == 2 && (await recLS(p)) == recS && s.n == 3, {s:r.scrTxt, rec:r.rec});
 await p.keyboard.press('d'); await W(300); r = await H('return g'); ok('D does nothing over a waiting saved game', !r.run && r.pend && !r.card, {run:r.run, card:r.card});
 await H('h.help(4); return 1'); await W(250); c = await card(p); ok('the Daily page over a waiting saved game: no Play button, it says why', c && c.busy && !c.go && c.sh <= c.ch + 1, c && {busy:c.busy, go:c.go});
 await p.keyboard.press('Escape'); await W(200);
 await p.click('[data-gp=wk-b0]'); await W(300); r = await H('return g');
 ok('Resume gives the saved level and score', r.run && r.mode == 'normal' && r.st.level == lvS && r.st.score == scS, r.st);
 // ---- shut: before a parade is finished ----
 await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(o => { localStorage.setItem('wl-whack-rec', JSON.stringify(o)); }, Object.assign({}, OLD, {qg:0}));
 await p.evaluate(app + '.P.saves && delete ' + app + '.P.saves.whack'); await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g'); s = await scrn(p);
 if (r.pend) { await p.click('[data-gp=wk-b1]'); await W(300); await H(calm + 'h.set({lives:1, shield:0}); h.show(1, "bomb"); h.hit(1); return 1'); await W(1500); r = await H('return g'); s = await scrn(p); }
 ok('no parade finished yet: the sixth button is shut and says what opens it, all inside the board', !r.digOpen && s.n == 6 && /\|Daily Dig: play a parade\*$/.test(s.btns) && s.in, s);
 await W(750); await p.keyboard.press('d'); await W(300); r = await H('return g'); c = await card(p);
 ok('D on the shut dig opens its card page with the lock line', !r.run && c && c.tabs == '00001' && c.lock && !c.go && /Opens after 1 finished Gopher Parade\. Parades so far: 0 of 1\./.test(c.txt) && c.sh <= c.ch + 1, c && {tabs:c.tabs, lock:c.lock, t:c.txt});
 await p.keyboard.press('Escape'); await W(200);
 // ---- a record file that cannot be read is left alone ----
 await p.evaluate(app+'.closeAll()'); await W(500); await p.evaluate(() => localStorage.setItem('wl-whack-rec', '{"lv":9,'));
 await p.reload(); await W(5000); await quiet(p); await open(p, app); await quiet(p); r = await H('return g');
 ok('unreadable records: the dig stays shut, nothing written', r.recBad && !r.digOpen && (await recLS(p)) == '{"lv":9,', {bad:r.recBad, o:r.digOpen});
 await H('h.help(4); return 1'); await W(250); c = await card(p); ok('unreadable records: the Daily page fits and shows zeros', c && c.stars == '0' && c.drec == 'db=0,dh=0,dg=0,dt=0' && c.sh <= c.ch + 1 && (await recLS(p)) == '{"lv":9,', c && {stars:c.stars, drec:c.drec});
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- phone (emulated iPhone 12, touch) ----
 const M = await L.start({ctx:{...devices['iPhone 12']}}); const q = M.p, HM = mk(q);
 await quiet(q); await q.evaluate(o => localStorage.setItem('wl-whack-rec', JSON.stringify(o)), OLD);
 await open(q, M.app); await quiet(q); let g = await HM('return g'); s = await scrn(q);
 ok('phone: six buttons on the board', g.touch && s.n == 6 && s.in && /\|Daily Dig$/.test(s.btns), s);
 if (shot) await q.screenshot({path:shot.replace('.png','-9.png')});
 await q.tap('[data-gp=wk-b2]'); await q.waitForTimeout(250); await q.tap('[data-tab="4"]'); await q.waitForTimeout(250); c = await card(q);
 ok('phone: the Daily page fits, five tabs on one line', c && c.tabs == '00001' && c.oneLine && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.go, c && {sh:c.sh, ch:c.ch, sw:c.sw, cw:c.cw, one:c.oneLine});
 if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
 await q.tap('[data-gp=wk-dgo]'); await q.waitForTimeout(400); await HM('h.set({dT:-1e6}); h.show(4, "miner"); return 1'); await q.waitForTimeout(150); await q.tap('[data-hole="4"]'); await q.waitForTimeout(120); await q.tap('[data-hole="4"]'); await q.waitForTimeout(120); g = await HM('return g');
 ok('phone: two taps bonk a lamp gopher for 4', g.run && g.mode == 'daily' && g.st.score == 4, {m:g.mode, st:g.st});
 await q.tap('[data-gp=wk-pb]'); await q.waitForTimeout(450); z = await pz(q); ok('phone: the pause has a Leave button that names no key', z && z.leave == 'Leave this game' && z.in, z);
 await q.tap('[data-gp=wk-leave]'); await q.waitForTimeout(100); z = await pz(q); g = await HM('return g'); ok('phone: one tap asks', g.paused && z.leave == 'Tap again to leave', z);
 if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
 await q.tap('[data-gp=wk-leave]'); await q.waitForTimeout(250); g = await HM('return g'); s = await scrn(q);
 ok('phone: the second tap leaves; the screen is inside the board', !g.run && g.lastEnd.left == 'daily' && /DIG LEFT/.test(s.txt) && s.in, s);
 ok('no page errors on the phone', !M.errs.filter(e => !/Failed to load resource/.test(e)).length, M.errs.slice(0, 4));
 await M.b.close();
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
