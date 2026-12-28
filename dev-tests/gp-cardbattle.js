// Games Polish, lap 1: Critter Cards (39d). Drawn critters and rivals, flip and hit feedback, the two soft-locks, How to play card, records, card backs, touch, the save after a reload, an old snapshot.
const L = require('./lib.js'); const { devices } = require('playwright'); const fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.cards, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('cardbattle')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cb-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const cc = (B, r, i) => at(B, r.L.ox + (i % r.L.cols)*(r.L.cw+8) + r.L.cw/2, r.L.oy + Math.floor(i / r.L.cols)*(r.L.ch+8) + r.L.ch/2);   // the middle of card i
 const pair = r => { const m = {}; let out = null; r.deck.forEach((c, i) => { if (c.gone) return; if (m[c.n] != null && !out) out = [m[c.n], i]; else if (m[c.n] == null) m[c.n] = i; }); return out; };          // two cards that match
 const odd = r => { const live = r.deck.map((c, i) => ({...c, i})).filter(c => !c.gone); for (const a of live) for (const z of live) if (a.n != z.n) return [a.i, z.i]; return null; };                 // two cards that do not
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cb-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cb-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent),
   crit:[...c.querySelectorAll('[data-crit]')].map(e => e.dataset.crit).join(), foes:[...c.querySelectorAll('[data-foe]')].map(e => e.dataset.foe).join(''), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cb-card]'));
 // the code of the game has no emoji left in it
 { const src = fs.readFileSync(__dirname + '/../games-more3.js', 'utf8'), a = src.indexOf("A.register('cardbattle'"), blk = src.slice(a, src.indexOf('\n}});', a)); ok('no emoji in the game code', a > 0 && blk.length > 5000 && !/\p{Extended_Pictographic}/u.test(blk), blk.length); }
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, Paw card back', r.st == 'ready' && !r.rec.bs && r.look == 'plain' && !r.recBad, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p); if (r) console.log('   card', r.crit, r.foes, r.recs, r.sks, r.emoji, r.sh, r.ch);
 ok('the How to play button opens the card: rules, 10 critters, 6 rivals not met, records, card backs, no emoji', r && /How to play/.test(r.txt) && /blocks the next hit/.test(r.txt) && /fresh cards are dealt/.test(r.txt) && r.crit == 'Fox,Bear,Owl,Wolf,Deer,Eagle,Frog,Hedgehog,Dragon,Unicorn' && r.foes == '000000' && r.recs == '0,0,0,0,0' && r.sks == 'plain1,leaf0,pine0,star0,moon0,sun0,crown0,ribbon0' && !r.emoji, r);
 ok('the card fits without scrolling and its button is on screen', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 ok('the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.cards)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(200);
 ok('Space on the card closes it and does not start a game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // start
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(700); r = await H('return g');
 ok('a click starts: Sneaky Raccoon, 8 cards face down, full health', r.st == 'play' && r.stage == 0 && r.foe == 'Sneaky Raccoon' && r.foeHp == 10 && r.myHp == 12 && r.deck.length == 8 && r.deck.every(c => !c.up && !c.gone) && r.score == 0, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 // a pair by mouse
 let pr = pair(r); const dm = {Fox:2,Bear:3,Owl:2,Wolf:3,Deer:2,Eagle:3,Frog:1,Hedgehog:1,Dragon:5,Unicorn:2}[r.deck[pr[0]].n];
 await p.mouse.click(...cc(B, r, pr[0])); r = await H('return g'); ok('a click turns one card up', r.deck[pr[0]].up && r.open == 1 && !r.pend, r);
 await p.mouse.click(...cc(B, r, pr[0])); r = await H('return g'); ok('a second click on the same card does nothing', r.open == 1, r);
 await p.mouse.click(...cc(B, r, pr[1])); r = await H('return g'); ok('the second card: a pair is waiting to land', r.pend == 'match' && r.open == 2, r);
 { const o = odd(r) || [0, 1]; const free = r.deck.findIndex((c, i) => !c.up && !c.gone); await p.mouse.click(...cc(B, r, free)); const r2 = await H('return g'); ok('a third card cannot be turned while two are up', r2.deck.filter(c => c.up).length == 2, r2); }
 await p.waitForTimeout(250); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(450); r = await H('return g');
 ok('the pair lands: rival hurt, points, pop text, sparks, the pair leaves', r.pairs == 1 && r.foeHp == 10 - dm && r.score == dm*30 && r.deck[pr[0]].gone && r.deck[pr[1]].gone && r.pops.includes('-' + dm) && r.parts > 0 && r.rec.p == 1 && !r.pend, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(500);
 // a miss by keyboard: arrows, Space, held Space, a capital letter
 await H('h.set({shield:0, myHp:12}); return 1');   /* the first pair may have been a Hedgehog (shield) or a healer */
 let od = odd(r); await p.mouse.move(...cc(B, r, od[0])); r = await H('return g'); ok('the mouse moves the cursor', r.cur == od[0], r);
 await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.down(' '); await p.keyboard.up(' '); r = await H('return g');
 ok('Space turns the card under the cursor; holding it does not turn more', r.deck[od[0]].up && r.open == 1, r);
 await p.mouse.move(...cc(B, r, od[1])); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g'); ok('two different cards: a miss is waiting', r.pend == 'miss', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.waitForTimeout(600); r = await H('return g');
 ok('the miss lands: the rival hits for 2, cards turn back', r.misses == 1 && r.myHp == 10 && r.deck.every(c => c.gone || !c.up) && r.pops.includes('-2') && r.hurtT > 0, r);
 await p.waitForTimeout(500);
 { const live = r.deck.map((c, i) => i).filter(i => !r.deck[i].gone); await p.mouse.move(...cc(B, r, live[0])); const c0 = (await H('return g.cur')); await p.keyboard.press('D'); const c1 = await H('return g.cur'); await p.keyboard.press('ArrowLeft'); const c2 = await H('return g.cur'); ok('a capital D and the arrow keys move the cursor over cards still on the table', c1 > c0 && !r.deck[c1].gone && c2 == c0, [c0, c1, c2]); }
 // a shield blocks
 await H('h.set({shield:1}); return 1'); od = odd(await H('return g')); await H(`h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(800); r = await H('return g');
 ok('a shield blocks the hit and is used up', r.shield == 0 && r.myHp == 10 && r.misses == 2 && r.pops.includes('Blocked!'), r);
 await p.waitForTimeout(400);
 // a save made while two cards are face up holds them face down (they used to stay up for good)
 od = odd(r); await H(`h.flip(${od[0]}); h.flip(${od[1]}); return 1`); r = await H('return {s:h.snap(), g:h.gp()}');
 ok('a save with two cards face up stores every card face down', r.g.pend == 'miss' && r.s.v == 1 && r.s.deck.length == 8 && r.s.deck.every(c => !c.up) && r.s.deck.filter(c => c.gone).length == 2 && r.s.foeHp == r.g.foeHp, r.s);
 await p.waitForTimeout(1100); r = await H('return g'); const hpNow = r.myHp;
 // beat the rival; a card flipped while the next rival is on its way used to break the next board
 await H('h.set({foeHp:.5}); return 1'); pr = pair(r); const sc0 = r.score, dm2 = {Fox:2,Bear:3,Owl:2,Wolf:3,Deer:2,Eagle:3,Frog:1,Hedgehog:1,Dragon:5,Unicorn:2}[r.deck[pr[0]].n];
 await H(`h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(560); r = await H('return g');
 ok('the rival is beaten: +300, banner, counted', r.won && r.beat == 1 && r.score == sc0 + dm2*30 + 300 && /SNEAKY RACCOON BEATEN \+300/.test(r.ban) && r.rec.f == 1, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 { const s2 = await H('return h.snap()'); ok('a save made in that gap holds the next rival fresh', s2.stage == 1 && s2.foeHp == 14 && s2.deck.length == 0, s2); }
 { const free = r.deck.findIndex(c => !c.gone); await H(`h.set({lock:0}); h.flip(${free}); return 1`); await p.mouse.click(...cc(B, r, free)); const r2 = await H('return g'); ok('no card can be turned while the next rival is on its way', r2.open == 0 && r2.deck.every(c => !c.up || c.gone), r2); }
 await p.waitForTimeout(900); r = await H('return g');
 ok('the next rival: Grumpy Boar, a fresh board, nothing left open', !r.won && r.stage == 1 && r.foe == 'Grumpy Boar' && r.foeHp == 14 && r.deck.length == 8 && r.deck.every(c => !c.up && !c.gone) && r.open == 0 && r.rec.bst == 2, r);
 await p.waitForTimeout(600); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 // Animations off: instant flips, no sparks
 await p.evaluate(() => { window.Arcade.lowFx = true; }); r = await H('return g'); pr = pair(r); await H(`h.flip(${pr[0]}); return 1`); await p.waitForTimeout(60); r = await H('return g'); ok('Animations off: the card is up at once', r.flips[pr[0]] == 1, r.flips);
 await H(`h.flip(${pr[1]}); return 1`); await p.waitForTimeout(600); r = await H('return g'); ok('Animations off: no sparks, the pair still counts', r.parts == 0 && r.pairs == 3, r);
 await p.evaluate(() => { window.Arcade.lowFx = false; }); await p.waitForTimeout(400);
 // every pair found: fresh cards
 await H('h.set({foeHp:14}); return 1');
 for (let i = 0; i < 3; i++) { r = await H('return g'); pr = pair(r); await H(`h.set({foeHp:14}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(820); }
 r = await H('return g'); ok('when every pair is found fresh cards are dealt', r.deck.length == 8 && r.deck.every(c => !c.up && !c.gone) && r.pairs == 6 && [r.ban].concat(r.banQ).some(s => /FRESH CARDS/.test(s)) && r.stage == 1, r);
 // stage 3: the Leaf card back
 pr = pair(r); await H(`h.set({foeHp:.5}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(1400); r = await H('return g');
 ok('stage 3 (Desert Scorpion): the Leaf card back is earned and put on', r.stage == 2 && r.foe == 'Desert Scorpion' && r.look == 'leaf' && r.newSk == 'Leaf' && r.rec.bst == 3 && [r.ban].concat(r.banQ).some(s => /NEW CARD BACK: LEAF/.test(s)), r);
 await p.waitForTimeout(500); if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 // the later rivals, for the pictures only
 if (shot) for (const [st2, nm] of [[3, 'gator'], [4, 'rex'], [5, 'phantom']]) { r = await H('return g'); pr = pair(r); await H(`h.set({stage:${st2 - 1}, foeHp:.5}); h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(1900); await p.screenshot({path:shot.replace('.png','-' + nm + '.png'), clip:{...clip(B), height:260*B.k}}); }
 r = await H('return g'); pr = pair(r); await H(`h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(900);
 r = await H('return g'); const mid = {stage:r.stage, score:r.score, myHp:r.myHp, foeHp:r.foeHp, shield:r.shield, deck:r.deck.map(c => c.n + (c.gone ? 'x' : '')).join(), pairs:r.pairs, misses:r.misses, beat:r.beat, look:r.look};
 // reload and resume
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000);
 const snap = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['cardbattle'])`); console.log('   saved snapshot:', String(snap).slice(0, 200));
 await open(p, app); await resume(p); await p.waitForTimeout(800);
 B = await box(p); r = await H('return g');
 ok('after a reload the saved game is offered with the same board, health, score and card back', r.st == 'ready' && r.skip && r.stage == mid.stage && r.score == mid.score && r.myHp == mid.myHp && r.foeHp == mid.foeHp && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck && r.deck.every(c => !c.up) && r.pairs == mid.pairs && r.misses == mid.misses && r.beat == mid.beat && r.look == mid.look, [r, mid]);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space goes on with the saved game', r.st == 'play' && r.score == mid.score && r.stage == mid.stage && r.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == mid.deck, r);
 // game over, the end screen guard
 od = odd(r); await H(`h.set({myHp:1, shield:0}); h.flip(${od[0]}); h.flip(${od[1]}); return 1`); await p.waitForTimeout(900); r = await H('return g');
 ok('no health left: the battle is over, records written', r.st == 'over' && r.rec.g == 1 && r.rec.bs == mid.score && r.rec.bst >= 3, r);
 await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 100)); r = await H('return g'); ok('the end screen cannot be skipped at once', r.st == 'over', r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 // the card: rivals met, records, picking a card back
 await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p); if (r) console.log('   card', r.foes, r.recs, r.sks, r.sh, r.ch);
 ok('the card shows the rivals met, the records and the open card backs', r && /^1{3,6}0*$/.test(r.foes) && r.foes.length == 6 && /Scorpion16 health/.test(r.txt) && r.recs.split(',')[0] != '0' && /^plain1,leaf1,pine[01],star0,moon0,sun0,crown0,ribbon0$/.test(r.sks) && r.sh <= r.ch + 1 && !r.emoji, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); r = await H('return g'); ok('picking Paw puts it on and keeps the card open', r.look == 'plain' && r.helpOpen, r);
 await p.click('[data-sk=star]', {force:true}); r = await H('return g'); ok('a card back that is not earned cannot be picked', r.look == 'plain', r);
 await p.click('[data-sk=leaf]'); await p.waitForTimeout(150); await p.click('[data-gp=cb-ok]'); await p.waitForTimeout(150);
 await p.mouse.click(...at(B, 240, 100)); await p.waitForTimeout(300); r = await H('return g'); ok('a click starts a new battle from stage 1 with nothing carried over', r.st == 'play' && r.stage == 0 && r.score == 0 && r.pairs == 0 && r.myHp == 12 && r.look == 'leaf' && r.rec.bst >= 3, r);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 // an unreadable record file is left alone
 await p.evaluate(() => { localStorage.setItem('wl-cards-rec', '{oops'); }); await p.reload(); await p.waitForTimeout(5000); await p.evaluate(() => { localStorage.setItem('wl-cards-rec', '{oops'); }); await open(p, app); await resume(p); await p.waitForTimeout(500);
 r = await H('return g'); ok('an unreadable record file: the game still opens', r.recBad && r.look == 'plain', r);
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); pr = pair(r); await H(`h.flip(${pr[0]}); h.flip(${pr[1]}); return 1`); await p.waitForTimeout(700);
 ok('and the file is never written over', (await p.evaluate(() => localStorage.getItem('wl-cards-rec'))) == '{oops');
 await b.close();
 // ---- a snapshot from before this build (emoji fields, two cards caught face up, no counters) still loads ----
 { const old = {v:1, stage:2, foeHp:9, myHp:7, myMax:12, shield:1, score:900, deck:[['\u{1F98A}','Fox',2],['\u{1F43B}','Bear',3],['\u{1F98A}','Fox',2],['\u{1F438}','Frog',1,2],['\u{1F43B}','Bear',3],['\u{1F438}','Frog',1,2],['\u{1F989}','Owl',2],['\u{1F989}','Owl',2]].map(([e, n, dmg, heal], i) => ({e, n, dmg, ...(heal ? {heal} : {}), up: i == 0 || i == 1, gone: i >= 6}))};
  const {b:b3, p:q, errs:e3, app:a3} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, saves:{cardbattle:old}}}); const H3 = mk(q);
  await open(q, a3); await resume(q); await q.waitForTimeout(800); let r3 = await H3('return g');
  ok('an old snapshot loads: same stage, score, health, shield and cards, all face down', r3.st == 'ready' && r3.skip && r3.stage == 2 && r3.foe == 'Desert Scorpion' && r3.foeHp == 9 && r3.myHp == 7 && r3.shield == 1 && r3.score == 900 && r3.deck.map(c => c.n + (c.gone ? 'x' : '')).join() == 'Fox,Bear,Fox,Frog,Bear,Frog,Owlx,Owlx' && r3.deck.every(c => !c.up), r3);
  await q.keyboard.press(' '); await q.waitForTimeout(200); await H3('h.flip(0); h.flip(2); return 1'); await q.waitForTimeout(700); r3 = await H3('return g');
  ok('and its cards still pair up (the two that were stuck face up can be played)', r3.st == 'play' && r3.pairs == 1 && r3.foeHp == 7 && r3.score == 960 && r3.deck[0].gone && r3.deck[2].gone, r3);
  ok('no page errors (old snapshot)', !e3.filter(e => !/Failed to load/.test(e)).length, e3.slice(0, 4)); await b3.close(); }
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  ok('phone: touch wording', r2.touch === true, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
  await q.touchscreen.tap(...at(B2, 240, 120)); await q.waitForTimeout(700); r2 = await H2('return g'); ok('phone: a tap starts and does not turn a card', r2.st == 'play' && r2.open == 0, r2);
  const pp = pair(r2); await q.touchscreen.tap(...cc(B2, r2, pp[0])); await q.touchscreen.tap(...cc(B2, r2, pp[1])); await q.waitForTimeout(700); r2 = await H2('return g');
  ok('phone: two taps find a pair', r2.pairs == 1 && r2.deck[pp[0]].gone && r2.score > 0, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
  const oo = odd(r2); await H2(`h.set({myHp:1, shield:0}); h.flip(${oo[0]}); h.flip(${oo[1]}); return 1`); await q.waitForTimeout(1700); r2 = await H2('return g');
  await q.touchscreen.tap(...at(B2, r2.HB.x + r2.HB.w/2, r2.HB.y + r2.HB.h/2)); await q.waitForTimeout(300);
  const c2 = await card(q); ok('phone: after the battle the card opens, fits the width, button on screen', r2.st == 'over' && c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && !c2.emoji, [r2.st, c2]);
  if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
