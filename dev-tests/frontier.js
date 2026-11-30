// FRONTIER PART 2: the 40× world engine — realms generate, gates out of the Heartland, explored bitsets, save size, reload, raids/saga moved to RZ
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; });
 const st0 = await D('return wm.adm.frontier("stats")'); ok('the Frontier engine loads', !!st0, st0);
 const op = await D('return wm.adm.frontier("openings")'); ok('4 gates lead out of the Heartland', op && op.length == 4, op);
 // every gate's inner end can be reached from camp (BFS over walkable tiles, gates/veils count as open)
 const reach = await D(`const T = d.tileAt, SOL = [0,0,1,1,0,0,1,1,0,1,0,0,1,1,1,1]; const ok = v => v == 9 || v == 13 || !SOL[v]; const N = 280, seen = new Uint8Array(N*N), q = [[50, 88]]; seen[88*N + 50] = 1;
   while (q.length) { const [x, y] = q.pop(); for (const [a, c] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + a, ny = y + c; if (nx < 0 || ny < 0 || nx >= N || ny >= N || seen[ny*N + nx] || !ok(T(nx, ny))) continue; seen[ny*N + nx] = 1; q.push([nx, ny]); } }
   return wm.adm.frontier("openings").map(o => { const x = o.dx ? (o.dx < 0 ? 0 : N - 1) : o.x, y = o.dy ? (o.dy < 0 ? 0 : N - 1) : o.y; return !!seen[y*N + x] && !SOL[T(x + o.dx, y + o.dy)]; });`);
 ok('each gate is reachable from camp and opens onto Frontier ground', reach.every(Boolean), reach);
 const reg = await D('return [d.regionAt ? 1 : 0]'); void reg;
 const realms = [];
 for (let i = 0; i < 9; i++) { const r = await D('return wm.adm.frontier("tp", ' + i + ')'); await D('for (let k = 0; k < 20; k++) d.update && d.update(.05)').catch(() => {}); await p.waitForTimeout(700);
   await D('d.foes().length = 0'); await p.waitForTimeout(250); await p.screenshot({path:__dirname + '/art/frontier-' + i + '.png'}); realms.push(r && r.reg); }
 ok('teleports land in all 8 realms + the Edge', new Set(realms.map(r => r == 'f_edge' ? 'edge' : (r || '').replace(/\d+$/, ''))).size == 9, realms);
 const st1 = await D('return wm.adm.frontier("stats")'); ok('only nearby chunks stay in memory', st1.chunks <= 160, st1);
 ok('walking around explores (bits saved)', st1.seen > 0 && st1.saveLen > 10, st1);
 // speed out in the Frontier (headless)
 const fps = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n/2); }; requestAnimationFrame(f); }));
 ok('runs smoothly in the Frontier (≥ 30 fps headless)', fps >= 30, fps);
 // a fresh chunk is cheap to make
 const gen = await D('const t0 = performance.now(); for (let k = 0; k < 8; k++) d.tileAt(-700 + k*32, 900); return performance.now() - t0;'); ok('making 8 new chunks takes < 160 ms', gen < 160, Math.round(gen));
 const full = await D('return wm.adm.frontier("fill")'); ok('save stays small even at 100% explored (< 2,000 chars)', full.saveLen < 2000 && full.pct >= .999, full);
 await D('wm.adm.frontier("clear")');
 // save + reload: you come back where you were, out in the Frontier
 const at = await D('wm.adm.frontier("tp", 4); return {x:Math.round(d.p.x), y:Math.round(d.p.y)}');
 await D('wm.close && wm.close()').catch(() => {}); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(5500); await world();
 const back = await D('return {x:Math.round(d.p.x), y:Math.round(d.p.y), reg:d.regionAt ? 0 : 0}'); ok('reload puts you back in the Frontier', Math.abs(back.x - at.x) < 60 && Math.abs(back.y - at.y) < 60, [at, back]);
 const ex = await D('return wm.adm.frontier("stats").seen'); ok('explored land survives a reload', ex > 0, ex);
 const raidX = await D('return [SG && SG.bounds ? 1 : 0]'); void raidX;
 // 16s: the Snow Cloak glides over Frontier rock/water/trees too (user bug: couldn't glide over anything out there)
 const gl = cloak => D(`d.W.saga = d.W.saga || {}; d.W.saga.cloak = ${cloak}; if (SG.setStam) SG.setStam(999); let hit = null; for (let ty = 60; ty < 220 && !hit; ty++) for (let tx = 330; tx < 620 && !hit; tx++) { const T = d.tileAt, G = v => v == 3 || v == 14; if (G(T(tx, ty)) && G(T(tx + 1, ty)) && G(T(tx + 2, ty)) && [0, 1, 5].includes(T(tx - 1, ty)) && [0, 1, 5].includes(T(tx - 2, ty))) hit = [tx, ty]; }
   if (!hit) return -1; d.p.x = (hit[0] - 1.5)*48; d.p.y = (hit[1] + .5)*48; d.p.vx = d.p.vy = 0; d.foes().length = 0; const x0 = d.p.x, K = wm.dbg().p3.keysObj(); K.ArrowRight = true; for (let i = 0; i < 14; i++) d.update(.05); K.ArrowRight = false; return Math.round(d.p.x - x0)`);
 const g0 = await gl(0), g1 = await gl(1); ok('Frontier: rock stops you without the cloak, the Snow Cloak glides over it', g0 >= 0 && g0 < 75 && g1 > g0 + 50, [g0, g1]);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3));
 await b.close(); })();
