// 25f: THE WILDS part W1: opens as an extra, 3 slots, FLAT + SIDE views, jump, enemies, levels, fires, the forever trade (two questions + the mage hint), a reload, an unreadable save, no tickets, no emojis
const L = require('./lib.js');
(async()=>{ for (const vp of [{width:1366,height:768}, {width:844,height:390}]) { const {b,p,errs,app} = await L.start({ctx:{viewport:vp, hasTouch:vp.width < 900}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 console.log('--- ' + vp.width + 'x' + vp.height);
 const tix0 = await p.evaluate(app + '.P.tickets');
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500);
 const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play; ' + s + ' })()');
 const K = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms || 60); await p.keyboard.up(k); await p.waitForTimeout(60); };
 let r = await D('return {scr:d.scr, slots:d.SV.slots.length, bad:d.SVbad, root:!!document.getElementById("wl-wilds")}');
 ok('opens on the title with 3 slots', r.scr == 'title' && r.slots == 3 && !r.bad && r.root, r);
 await p.screenshot({path:'dev-tests/art/wilds-title-' + vp.width + '.png'});
 await K('Enter'); await p.waitForTimeout(300);
 await p.evaluate(() => { const d = window.WLWilds._dbg(); if (d.S) d.S.opt = {auto:0}; });   // these checks press F themselves (auto attack has its own test: wilds-w3.js)
 r = await D('return {scr:d.scr, area:q.id, view:q.A.view, hp:d.S.hp, cls:d.S.cls, x:q.P.x}');
 ok('Enter starts walk 1 in Cinder Halt (FLAT), 5 hearts, no trade', r.scr == 'play' && r.area == 'halt' && r.view == 'flat' && r.hp == 5 && r.cls == 'none', r);
 const x0 = r.x; await K('KeyD', 500); r = await D('return {x:q.P.x, lane:q.P.lane}'); ok('D walks right', r.x > x0 + 40, r);
 await K('KeyS'); r = await D('return q.P.lane'); ok('S changes lane in a FLAT area', r == 2, r);
 await p.keyboard.press('Space'); await p.waitForTimeout(100); r = await D('return q.P.hop'); ok('Space hops in a FLAT area', r > 0, r);
 // Oda, then a teacher: two questions and the mage hint, and "Not yet" changes nothing
 await D('q.P.x = 380; q.P.lane = 0; return 1'); await p.waitForTimeout(200); await K('KeyE'); await p.waitForTimeout(100);
 r = await D('return d.panel && d.panel.who'); ok('E next to Oda Venn opens her talk', r == 'Oda Venn', r);
 await p.screenshot({path:'dev-tests/art/wilds-halt-' + vp.width + '.png'});
 for (let i = 0; i < 8; i++) await K('KeyE'); r = await D('return {p:!!d.panel, seen:d.S.seen.oda}'); ok('her lines end and are remembered', !r.p && r.seen == 1, r);
 await D('q.P.x = 824; q.P.lane = 0; return 1'); await p.waitForTimeout(200); await K('KeyE'); await K('KeyE');
 r = await D('return {who:d.panel.who, n:d.panel.choices && d.panel.choices.length}'); ok('Sergeant Holt offers the trade with a choice', r.who == 'Sergeant Holt' && r.n == 2, r);
 await K('KeyE'); r = await D('return d.panel.text'); ok('first yes: the card shows what you get and what closes, and asks "You sure?"', /You get:/.test(r) && /Closed for good:/.test(r) && /You sure\?$/.test(r), r.slice(0, 80));
 await K('KeyE'); r = await D('return {t:d.panel.text, cls:d.S.cls}'); ok('second question: "Really sure?" and it points BACK, behind the Halt; still no trade', /Really sure\?/.test(r.t) && /behind the Halt/.test(r.t) && r.cls == 'none', r.t.slice(0, 60));
 await K('KeyS'); await K('KeyE'); await K('KeyE'); r = await D('return {cls:d.S.cls, p:!!d.panel}'); ok('"Let me think" leaves you with no trade', r.cls == 'none' && !r.p, r);
 // the road: SIDE view
 await D('q.P.x = 1900; return 1'); await p.waitForTimeout(300); r = await D('return {area:q.id, view:q.A.view, foes:q.foes.length, saved:d.SV.slots[0].at.a}');
 ok('walking off the east end goes to the Sunk Road (SIDE), with enemies, and the area is saved', r.area == 'road' && r.view == 'side' && r.foes == 14 && r.saved == 'road', r);
 await p.waitForTimeout(400); const y0 = await D('return q.P.y'); await p.keyboard.down('Space'); await p.waitForTimeout(250); r = await D('return q.P.y'); await p.keyboard.up('Space'); ok('Space jumps in a SIDE area', r < y0 - 30, {y0, r});
 await p.waitForTimeout(900); r = await D('return {y:q.P.y, on:!!q.P.on}'); ok('and lands again on the ground', r.y == 440 && r.on, r);
 await p.screenshot({path:'dev-tests/art/wilds-road-' + vp.width + '.png'});
 // a fight
 r = await D('const e = q.foes[0]; q.P.x = e.x - 20; q.P.y = e.y; q.P.dir = 1; q.P.inv = 9; const hp = e.hp; d.press("hit"); return {d:hp - e.hp}'); ok('F hits the Husk in front for 2', r.d == 2, r);
 r = await D('const e = q.foes[0]; q.P.cd = 0; d.S.xp = 0; q.hitFoe(e, 99); return {xp:d.S.xp, cin:d.S.cin}'); ok('a dead Husk gives experience and cinders', r.xp == 6 && r.cin == 2, r);
 r = await D('q.P.inv = 0; d.S.hp = 5; q.hurt(9, q.P.x + 5); return d.S.hp'); ok('no hit takes more than 40% of your hearts (9 → 2 of 5)', r == 3, r);
 r = await D('q.gain(40, 0, 0, 0); return {lvl:d.S.lvl, pts:d.S.pts, hp:d.S.hp}'); ok('enough experience: level 2, 2 points, hearts refilled', r.lvl >= 2 && r.pts >= 2 && r.hp == 5, r);
 await K('KeyC'); r = await D('return d.panel && d.panel.k'); await p.screenshot({path:'dev-tests/art/wilds-you-' + vp.width + '.png'}); await K('KeyE'); const g1 = await D('return {grit:d.S.st.grit, pts:d.S.pts}'); await K('KeyC');
 ok('C opens the character page; a point into Grit', r == 'char' && g1.grit == 1, g1);
 // falling
 r = await D('q.P.inv = 0; d.S.hp = 5; const sx = q.P.safe.x; q.P.x = 560; q.P.y = 700; q.P.vy = 0; return sx'); await p.waitForTimeout(250); const f = await D('return {hp:d.S.hp, x:q.P.x, y:q.P.y}'); ok('falling in the pit costs 1 heart and puts you back on safe ground', f.hp == 4 && Math.abs(f.x - r) < 2, f);
 // the fire
 await D('q.P.x = 1500; q.P.y = 440; q.P.vy = 0; q.foes.length = 3; d.S.flask = 0; return 1'); await p.waitForTimeout(200); await K('KeyE'); r = await D('return {hp:d.S.hp, max:d.S.st.grit + 5, flask:d.S.flask, at:d.S.at, foes:q.foes.length}');
 ok('E at a fire: full hearts and flask, saved there, enemies are back', r.hp == r.max && r.flask == 2 && r.at.k == 'fire' && r.at.id == 'road1' && r.foes == 14, r);
 // the mage: reachable, asks once, forever
 // 25l: the mage is BEHIND the Halt: west gate, the Back Lot, a door, a room, a cat in a hat
 await D('q.go("halt", {k:"spawn"}); q.P.x = 8; return 1'); await p.waitForTimeout(300); r = await D('return {area:q.id, x:q.P.x}'); ok('walking off the WEST end of Cinder Halt goes back to the Back Lot', r.area == 'lot', r);
 await D('q.P.x = 212; q.P.lane = 0; return 1'); await p.waitForTimeout(300); r = await D('return {area:q.id, near:q.near && q.near.t}'); ok('standing at the door does not go in by itself', r.area == 'lot' && r.near == 'gate', r);
 await K('KeyE'); await p.waitForTimeout(300); r = await D('return {area:q.id, who:q.A.people[0].look, inside:q.A.inside}'); ok('E at the door: a room, and a cat', r.area == 'room' && r.who == 'cat' && r.inside == 1, r);
 await p.screenshot({path:'dev-tests/art/wilds-room-' + vp.width + '.png'});
 await D('q.P.x = 312; q.P.lane = 1; return 1'); await p.waitForTimeout(250); await K('KeyE'); for (let i = 0; i < 3; i++) await K('KeyE');
 r = await D('return {who:d.panel && d.panel.who, n:d.panel && d.panel.choices && d.panel.choices.length}'); ok('the cat in the hat offers to show you', r.n == 2 && /cat/.test(r.who), r);
 await K('KeyE'); r = await D('return d.panel.text'); ok('his card shows what you get and what closes before the yes', /Mage\. You get:/.test(r) && /Closed for good:/.test(r), r.slice(0, 50));
 await K('KeyE'); await p.waitForTimeout(100); r = await D('return {cls:d.S.cls, saved:d.SV.slots[0].cls}'); ok('one yes: Mage, saved at once', r.cls == 'mage' && r.saved == 'mage', r); await K('KeyE');
 await D('q.go("halt", {k:"spawn"}); q.P.x = 824; q.P.lane = 0; return 1'); await p.waitForTimeout(200); await K('KeyE'); r = await D('return {t:d.panel.text, ch:!!d.panel.choices}'); await K('KeyE');
 ok('a trade is forever: Holt no longer offers his', !r.ch && /already chose/.test(r.t), r.t);
 r = await D('const n0 = q.shots.length; q.P.cd = 0; d.press("hit"); return {n:q.shots.length - n0, pierce:q.shots[q.shots.length - 1].pierce}'); ok('the Mage shoots a bolt that passes through one enemy', r.n == 1 && r.pierce == 1, r);
 // Escape = save and leave; a reload keeps everything
 const snap = await D('return JSON.stringify({l:d.S.lvl, c:d.S.cls, g:d.S.st.grit, cin:d.S.cin, a:d.S.at.a})'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 r = await p.evaluate(() => ({root:!!document.getElementById('wl-wilds')})); ok('Escape saves and leaves', !r.root, r);
 await p.reload(); await p.waitForTimeout(4000); await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); await K('Enter'); await p.waitForTimeout(300);
 r = await D('return JSON.stringify({l:d.S.lvl, c:d.S.cls, g:d.S.st.grit, cin:d.S.cin, a:d.S.at.a})'); ok('after a reload the walk is exactly as it was', r == snap, r);
 r = await D('return {s2:d.SV.slots[1], s3:d.SV.slots[2]}'); ok('the other two slots are still empty', r.s2 == null && r.s3 == null);
 // an unreadable save is never overwritten
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); const key = await p.evaluate(() => Object.keys(localStorage).find(k => k.startsWith('wl-wilds-v1:'))); await p.evaluate(k => localStorage.setItem(k, '{broken'), key);
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(600); await K('Enter'); await p.waitForTimeout(200); r = await D('return {bad:d.SVbad, scr:d.scr}'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); const raw = await p.evaluate(k => localStorage.getItem(k), key);
 ok('an unreadable save: the game says so, will not start, and leaves the save untouched', r.bad && r.scr == 'title' && raw == '{broken', {r, raw});
 const tix1 = await p.evaluate(app + '.P.tickets'); ok('The Wilds pays no tickets', tix1 == tix0, {tix0, tix1});
 const fs = require('fs'), src = ['the-wilds.js', 'the-wilds-areas.js', 'the-wilds-art.js', 'the-wilds-story.js', 'the-wilds-play.js', 'music-wilds.js'].map(f => fs.readFileSync(f, 'utf8').replace(/^\s*\/\/.*$/gm, '')).join('\n');
 ok('no emojis, no Wilderland names, no tickets or api.over in the Wilds files', !/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(src) && !/Bau Bau|Mau Mau|Minccino|Loki|Dumpling|Snow Kingdom|api\.over|tickets\s*[+=]/.test(src));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); } })();
