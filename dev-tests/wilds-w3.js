// 25o: THE WILDS: auto attack + auto target (T), and the Hollow Mill (the STEP view: one square at a time, the world moves after you)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play, G = W.grid; ' + s + ' })()');
 const K = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms || 60); await p.keyboard.up(k); await p.waitForTimeout(80); };
 await K('Enter'); await p.waitForTimeout(300);
 let r = await D('return d.S.opt'); ok('a new walk starts with auto attack ON', r && r.auto == 1, r);
 // side view: a Husk in reach is targeted and hit with no key pressed
 await D('q.go("road", {k:"spawn"}); q.foes.length = 1; const e = q.foes[0]; e.x = q.P.x + 24; e.y = q.P.y; e.lo = e.hi = e.x; e.hp = 8; q.P.inv = 99; return 1'); await p.waitForTimeout(700);
 r = await D('const e = q.foes[0]; return {hp:e ? e.hp : 0, tgt:!!q.tgt}'); ok('SIDE: the Husk next to you is marked and hit by itself (8 → less)', r.hp < 8, r);
 await K('KeyT'); r = await D('q.foes.length = 0; q.foes.push({i:70, k:"husk", x:q.P.x + 24, y:q.P.y, hx:0, hy:0, lo:q.P.x + 24, hi:q.P.x + 24, dir:1, hp:8, mode:"idle", tm:0, hurt:0, ph:0}); q.P.inv = 99; return d.S.opt.auto'); await p.waitForTimeout(600); const off = await D('return q.foes[0].hp');
 ok('T switches it off: the same Husk is left alone, and the choice is saved', r == 0 && off == 8 && (await D('return d.SV.slots[0].opt.auto')) == 0, {r, off}); await K('KeyT');
 // top view: an archer turns to an enemy up and to the right and shoots it
 await D('d.S.cls = "archer"; q.go("flats", {k:"spawn"}); q.foes.length = 0; q.foes.push({i:71, k:"husk", x:q.P.x + 80, y:q.P.y - 80, hx:q.P.x + 80, hy:q.P.y - 80, dir:1, hp:8, mode:"idle", tm:0, hurt:0, ph:0}); q.P.inv = 99; q.P.fx = -1; q.P.fy = 0; return 1'); await p.waitForTimeout(900);
 r = await D('const e = q.foes[0]; return {hp:e ? e.hp : 0, fx:q.P.fx, fy:q.P.fy}'); ok('TOP: the archer aims at an enemy up and to the right by itself and hits it', r.hp < 8, r);
 await p.screenshot({path:'dev-tests/art/wilds-auto.png'});
 // the Hollow Mill
 r = await D('const A = W.AREAS.mill, M = A.map, seen = new Set(["2,1"]), todo = [[2, 1]]; while (todo.length) { const [x, y] = todo.pop(); for (const [a, c] of [[1,0],[-1,0],[0,1],[0,-1]]) { const k = (x + a) + "," + (y + c); if (!seen.has(k) && M[y + c] && M[y + c][x + a] == ".") { seen.add(k); todo.push([x + a, y + c]); } } } return {view:A.view, rows:M.length, cols:M.every(s => s.length == 32), east:seen.has("30,16"), fires:A.fires.every(f => seen.has((f.gx + 1) + "," + f.gy)), foes:A.foes.every(f => seen.has(f[1] + "," + f[2]))}');
 ok('the Mill is a fourth kind of view (grid), and every sign, fire and enemy can be walked to', r.view == 'grid' && r.rows == 18 && r.cols && r.east && r.fires && r.foes, r);
 await D('d.S.cls = "none"; q.go("flats", {k:"spawn"}); q.foes.length = 0; q.P.x = 1420; return 1'); await p.waitForTimeout(400); r = await D('return {area:q.id, g:G.state() && [G.state().x, G.state().y]}'); ok('the east end of the Flats leads into the Hollow Mill, next to its sign', r.area == 'mill' && r.g.join() == '2,1', r);
 await p.waitForTimeout(600); r = await D('const s = G.state(); return {x:s.x, turn:s.turn, f0:s.foes.map(e => e.x + "," + e.y).join("|")}'); const st0 = r; await p.waitForTimeout(700); r = await D('const s = G.state(); return {turn:s.turn, f1:s.foes.map(e => e.x + "," + e.y).join("|")}');
 ok('nothing moves while you stand still', r.turn == st0.turn && r.f1 == st0.f0, r);
 await K('KeyD'); r = await D('const s = G.state(); return {x:s.x, y:s.y, turn:s.turn}'); ok('one press of D is exactly one square, and one turn passes', r.x == 3 && r.y == 1 && r.turn == st0.turn + 1, r);
 await K('KeyW'); r = await D('const s = G.state(); return {x:s.x, y:s.y, turn:s.turn}'); ok('a wall does not let you through and costs no turn', r.y == 1 && r.turn == st0.turn + 1, r);
 await p.screenshot({path:'dev-tests/art/wilds-mill.png'});
 r = await D('const s = G.state(); s.foes.length = 0; s.foes.push({i:80, k:"husk", x:s.x + 1, y:s.y, dx:s.x + 1, dy:s.y, hp:8, mode:"", ux:0, uy:0, hurt:0, dir:1}); d.S.hp = 5; d.S.st.grit = 0; return 1'); await K('KeyD'); r = await D('const s = G.state(); return {x:s.x, hp:s.foes[0].hp, mine:d.S.hp}');
 ok('walking into an enemy hits it (8 → 6) instead of moving, and it hits back on its turn', r.x == 3 && r.hp == 6 && r.mine == 4, r);
 r = await D('const s = G.state(); const e = s.foes[0]; e.hp = 1; d.S.xp = 0; return 1'); await K('KeyF'); r = await D('const s = G.state(); return {n:s.foes.length, xp:d.S.xp}'); ok('F hits the square you face; a dead enemy gives experience', r.n == 0 && r.xp > 0, r);
 r = await D('const s = G.state(); s.foes.push({i:81, k:"hound", x:s.x + 4, y:s.y, dx:s.x + 4, dy:s.y, hp:10, mode:"", ux:0, uy:0, hurt:0, dir:-1}); s.x = 8; s.y = 5; s.foes[0].x = 4; s.foes[0].y = 5; d.S.hp = 5; return 1'); await K('Space'); r = await D('return G.state().foes[0].mode'); await K('KeyW'); const aft = await D('const s = G.state(); return {hound:[s.foes[0].x, s.foes[0].y], me:[s.x, s.y], hp:d.S.hp}');
 ok('a Rail Hound in line with you glows for one turn, then charges 4 squares: step out of its row and it misses', r == 'tele' && aft.hp == 5 && aft.hound[0] == 8 && aft.me[1] == 4, {r, aft});
 await D('const s = G.state(); s.foes.length = 0; s.x = 2; s.y = 3; d.S.hp = 2; return 1'); await K('KeyE'); r = await D('return {hp:d.S.hp, at:d.S.at, foes:G.state().foes.length}'); ok('E next to the fire rests, saves there, and the Mill resets', r.hp == 5 && r.at.id == 'mill1' && r.foes == 15, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(4000); await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); await K('Enter'); await p.waitForTimeout(300);
 r = await D('return {area:q.id, g:[G.state().x, G.state().y]}'); ok('after a reload you stand beside that fire in the Mill', r.area == 'mill' && r.g.join() == '4,3', r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();
