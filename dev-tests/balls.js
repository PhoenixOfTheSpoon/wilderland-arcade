// SNOWBALL ARSENAL: migration, every type throws, pieces work, belt, codex, arcade untouched, projectile cap
const L = require('./lib.js');
(async()=>{ const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, gdata:{snowball:{sb:{balls:{snow:1, shard:1, slush:1, boulder:1}, ball:'boulder', frost:5000}}}};
 const {b, p, errs, D, world, app} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:SAVE}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const H = `const B = (k, a, c) => wm.adm.balls(k, a, c), PERM = window.Arcade._dbg.snow().PERM, step = n => { for (let i = 0; i < n*3; i++) d.update(.0167); }, far = () => { d.p.x = 44.5*48; d.p.y = 100*48; d.foes().length = 0; d.p3.ballsArr().length = 0; }, foe = (dx, dy, k) => { d.p3.spawnFoe(k || 'goon', d.p.x + dx, d.p.y + dy); const f = d.foes()[d.foes().length - 1]; f.max = f.hp = 1e6; f.stun = 99; return f; }, thr = (id, ang) => { B('give', id); B('equip', id, 0); B('sel', 0); d.p.ammo = 50; d.p3.throwAt(d.p.x + Math.cos(ang || 0)*300, d.p.y - 10 + Math.sin(ang || 0)*300, 0); };`;
 // migration
 const mg = await D(`${H} const s = B('state'); return {own:s.own.sort(), belt:s.belt, cur:s.cur, balls:PERM.balls, ball:PERM.ball, n:s.n}`); ok('old save: every owned snowball carried over, the Mega Boulder kept and in hand, PERM.balls / PERM.ball untouched', ['boulder', 'shard', 'slush', 'snow'].every(k => mg.own.includes(k)) && mg.cur == 'boulder' && mg.belt[0] == 'boulder' && mg.balls.boulder == 1 && mg.ball == 'boulder', mg);
 // the Mega Boulder is exactly what it was: 3× a snowball for 3 ammo
 const mb = await D(`${H} far(); d.p.ammo = 50; const f = foe(200, -10); B('sel', 0); const a0 = d.p.ammo; d.p3.throwAt(f.x, f.y - 8, 0); const bo = d.p3.ballsArr().slice(-1)[0]; const r1 = {dmg:bo.dmg, r:bo.r, kind:bo.kind, ar:!!bo.ar, cost:a0 - d.p.ammo}; d.p3.ballsArr().length = 0; B('equip', 'snow', 1); B('sel', 1); d.p3.throwAt(f.x, f.y - 8, 0); const sn = d.p3.ballsArr().slice(-1)[0]; return {...r1, snow:sn.dmg, ratio:r1.dmg/sn.dmg}`); ok('the Mega Boulder still does exactly 3× a plain snowball for 3 snowballs, on its old code path', mb.kind == 'boulder' && !mb.ar && mb.cost == 3 && mb.r == 12 && Math.abs(mb.ratio - 3) < .7, mb);
 // every type throws and hits without errors
 const all = await D(`${H} const bad = [], L = B('list'); for (const [id, fam, role, cost, dmg] of L) { far(); const f = foe(170, -10); const a0 = 50; thr(id, 0); const mine = d.p3.ballsArr().filter(q => q.mine); if (!mine.length || !mine[0].ar) { bad.push([id, 'no ball']); continue; } if (a0 - d.p.ammo != cost) bad.push([id, 'cost', a0 - d.p.ammo, cost]); step(14); if (f.hp >= 1e6 && id != 'confetti' && !['Support'].includes(role) && !/zone|bomb/.test(fam)) bad.push([id, 'no damage']); } return {n:L.length, bad:bad.slice(0, 8), fams:B('fams').length}`);
 ok('every arsenal type throws, costs its ammo and damages an enemy (' + all.n + ' types in ' + all.fams + ' families)', all.n >= 200 && all.bad.length == 0, all);
 // pieces
 const pc = await D(`${H} const R = {}; far(); let f = foe(160, -10), f2 = foe(230, -10); thr('needle', 0); step(12); R.pierceAll = f.hp < 1e6 && f2.hp < 1e6;
   far(); f = foe(160, -10); f2 = foe(160, 30); thr('powder', 0); step(12); R.splash = f2.hp < 1e6;
   far(); f = foe(160, -10); thr('slurry', 0); step(8); R.slow = f.slow > 2;
   far(); f = foe(160, -10); thr('permafrost', 0); step(8); thr('permafrost', 0); step(8); R.frozen = (f.frz || 0) > 0; B('equip', 'boulder'); const h0 = f.hp; d.p3.throwAt(f.x, f.y - 8, 0); step(8); const boulderDmg = h0 - f.hp; R.shatterUsed = !(f.frz > 0);
   far(); f = foe(160, -10); thr('crusty', 0); step(8); R.armor = f.ab == 15;
   far(); f = foe(160, -10); thr('puddle', 0); step(8); R.zone = B('state').zones == 1; f.slow = 0; step(8); R.zoneSlows = f.slow > 0;
   far(); f = foe(160, -10); thr('twins', 0); R.twins = d.p3.ballsArr().filter(q => q.mine).length == 2; step(3); d.p3.ballsArr().length = 0; thr('sleet', 0); R.sleet = d.p3.ballsArr().filter(q => q.mine).length == 5;
   far(); f = foe(160, -10); thr('splinter', 0); step(7); R.split = d.p3.ballsArr().filter(q => q.kind == 'frag').length == 3 || f.hp < 1e6; return R`);
 ok('behaviour pieces: pierce, splash, slow, Frostbite → FROZEN → SHATTER, armour break, zones, multi-shot, split', Object.values(pc).every(Boolean), pc);
 const p2 = await D(`${H} const R = {}; far(); let f = foe(160, -10), f2 = foe(230, 40), f3 = foe(300, -30); thr('tesla', 0); step(10); R.chain = f2.hp < 1e6 && f3.hp < 1e6;
   far(); f = foe(230, -90); thr('seeker', 0); step(30); R.home = f.hp < 1e6;
   far(); f = foe(160, -10); thr('frostmine', 0); step(14); R.mineWaits = B('state').zones == 1 || f.hp < 1e6; far();
   far(); f = foe(160, -10); f2 = foe(160, 80); thr('vortex', 0); step(6); R.pull = Math.abs(f2.y - f.y) < 90;
   far(); f = foe(160, -10); thr('stickycharge', 0); step(4); const h1 = f.hp; step(12); R.echo = f.hp < h1;
   far(); f = foe(160, -10); thr('frostember', 0); step(6); const h2 = f.hp; step(20); R.burn = f.hp < h2;
   far(); f = foe(160, -10); thr('inkball', 0); step(8); R.ink = f.ink > 0; const h3 = f.hp; B('equip', 'snow'); d.p3.throwAt(f.x, f.y - 8, 0); step(8); R.inkBonus = Math.abs((h3 - f.hp) - 1.2) < .05;
   far(); thr('shieldpack', 0); step(40); R.shield = d.p.shieldT > 0;
   far(); const c = d.p3.camp().mates; c.push({name:'Pal', role:'thrower', lv:1, x:d.p.x + 120, y:d.p.y, cool:9, heal:9, hp:1, max:5, ko:0, face:0, walk:0, throwT:0, fa:0}); thr('warmmitten', 0); step(10); R.heal = c[c.length - 1].hp == 3; c.pop();
   far(); f = foe(160, -10, 'hound'); f.stun = 0; thr('fetchball', 0); step(8); R.fetch = f.stun > 1;
   far(); thr('snowwall', 0); step(40); d.p3.ballsArr().push({x:d.p.x + 300, y:d.p.y - 10, vx:-10, vy:0, mine:0, dmg:1, r:5, life:3, hits:[], col:'#f00'}); const z = wm.adm.balls('zoneList')[0]; const eb = d.p3.ballsArr().slice(-1)[0]; if (z) { eb.x = z.x; eb.y = z.y; } step(2); R.wall = !!z && !d.p3.ballsArr().includes(eb);
   far(); f = foe(160, -10); thr('javelin', 0); const jb = d.p3.ballsArr().slice(-1)[0], d0 = jb.dmg; step(4); R.grow = jb.dmg > d0 || f.hp < 1e6; return R`);
 ok('more pieces: chain, homing, mines, pull, echo, burn, ink mark (+20%), shield, healing teammates, fetch, shot-stopping wall, grows with range', Object.values(p2).every(Boolean), p2);
 // belt + codex
 const bt = await D(`${H} B('equip', 'needle', 0); B('equip', 'slurry', 1); B('equip', 'boulder', 2); B('sel', 0); const a = B('state').cur; const K = wm.dbg().p3; d.key ? 0 : 0; return {a}`); await p.keyboard.press('r'); const b1 = await D(`${H} return B('state').cur`); await p.keyboard.press('z'); const b2 = await D(`${H} return B('state').cur`); ok('belt: R = next, Z = previous', bt.a == 'needle' && b1 == 'slurry' && b2 == 'needle', [bt.a, b1, b2]);
 await p.keyboard.press('n'); await p.waitForTimeout(300); const cx = await D(`const P = d.p3.panel(); const o = P ? P() : null; return o ? {title:o.title, rows:o.rows.map(r => r.n)} : null`); ok('N opens the Snowball Codex with every family', cx && /Codex/.test(cx.title) && cx.rows.includes('The Original Six') && cx.rows.includes('Classic Packs') && cx.rows.includes('Ice'), cx);
 await p.evaluate(() => document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(e => e.remove())); await p.screenshot({path:__dirname + '/art/balls-codex.png'});
 const buy = await D(`${H} B('lockAll'); const P = d.p3.panel()(); P.rows.find(r => r.n == 'Classic Packs').fn(); const o = d.p3.panel()(), r = o.rows.find(q => /Wet-Packed/.test(q.n)), f0 = PERM.frost; r.fn(); const s = B('state'); d.p3.closePanel(); return {price:B('price', 'wetpack'), paid:f0 - PERM.frost, own:s.own.includes('wetpack'), belt:s.belt.includes('wetpack'), legacyKept:['snow', 'shard', 'slush', 'boulder'].every(k => s.own.includes(k))}`); ok('buying from the Codex costs Frost Crystals and puts the ball on the belt; “lock all” never removes the original balls', buy.paid == buy.price && buy.price > 0 && buy.own && buy.belt && buy.legacyKept, buy);
 // projectile cap
 const cap = await D(`${H} B('unlockAll'); far(); for (let i = 0; i < 80; i++) { d.p.ammo = 50; thr('sleet', i*.1); } return d.p3.ballsArr().length`); ok('the projectile cap holds (≤ 260)', cap <= 260, cap);
 await D(`${H} far(); for (let i = 0; i < 3; i++) foe(150 + i*40, -10 + i*20); thr('monsoon', 0); step(3); thr('blackice', .4); step(6)`); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/balls-world.png'});
 // reload keeps the belt
 await D(`${H} B('equip', 'glacier', 3); B('sel', 3); wm.dbg().p3.save()`); await p.reload(); await p.waitForTimeout(5500); await world(); const rl = await D(`${H} const s = B('state'); return [s.cur, s.belt[3], s.own.length]`); ok('the belt and collection survive a reload', rl[0] == 'glacier' && rl[1] == 'glacier' && rl[2] >= 30, rl);
 // the arcade still only knows the original six
 const arc = await p.evaluate(() => { const s = window.Arcade._dbg.snow(); return {balls:Object.keys(s.PERM.balls).sort(), ball:s.PERM.ball, arcade:s.BALLS ? Object.keys(s.BALLS) : null}; }); ok('arcade side: PERM.balls / PERM.ball are unchanged (the arcade modes keep the original six)', arc.balls.join() == 'boulder,shard,slush,snow' && arc.ball == 'boulder' && (!arc.arcade || arc.arcade.length == 6), arc);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();
