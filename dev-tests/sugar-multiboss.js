// 37m (Jonah, Dec 18: "for some reason I can't spawn more than one boss and I want to be able to change the x up to 50x with admin powers").
// 1 an admin's spawn command adds a boss each time (it used to do nothing while one was alive), up to 12; 2 every one of them is a real boss
// (own AI and warnings, takes damage with its own shield and armour, hits the keep); 3 the top bar follows the newest and moves to another when
// that one falls; 4 the wave only ends when all are gone; 5 an ordinary level still has exactly one boss; 6 speed: a player gets 1 and 2 only,
// an admin steps 1, 2, 5, 10, 25, 50 and can type any 1 to 50; a saved 25 reads as 1 for a player; the game really runs faster.
// node -r ./dev-tests/disk-serve.js dev-tests/sugar-multiboss.js
const L = require('./lib.js');
(async()=>{ const o = await L.start({ctx:{viewport:{width:1366, height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 await o.p.evaluate(o.app + '.openSugar()'); await o.p.waitForTimeout(2500);
 const S = s => o.p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 let r = await S(`for (let k = 1; k < 30; k++) d.SV.done[k] = {s:1}; d.startLevel(6, "normal"); d.startWave(); d.enemies.length = 0; d.spawnQ.length = 0; const n = () => d.enemies.filter(e => e.k == 'BOSS' && !e.dead).length; const out = [n()];
   d.applyCmd('spawn', 'BOSS:radish'); out.push(n()); d.applyCmd('spawn', 'BOSS:cauli'); out.push(n()); d.applyCmd('spawn', 'BOSS:king'); out.push(n()); for (let k = 0; k < 20; k++) d.applyCmd('spawn', 'BOSS:beet'); out.push(n()); return {out, top:d.boss && d.boss.bk, kinds:d.enemies.filter(e => e.k == 'BOSS').map(e => e.bk).slice(0, 4)};`);
 ok('1 each admin boss spawn adds one (1, 2, 3), capped at 12 alive', r.out.join() == '0,1,2,3,12' && r.kinds.join() == 'radish,cauli,king,beet', r);
 ok('3 the top bar follows the newest boss', r.top == 'beet', r.top);
 r = await S(`const Bs = d.enemies.filter(e => e.k == 'BOSS'); const p0 = Bs.map(b => [b.x, b.y, b.t]); for (let k = 0; k < 200; k++) { d.spawnQ.length = 0; d.hero.inv = 9; d.update(.05); } const moved = Bs.filter((b, i) => Math.hypot(b.x - p0[i][0], b.y - p0[i][1]) > 20).length, aged = Bs.filter((b, i) => b.t > p0[i][2] + 5).length;
   const X = d.X(), rad = Bs[0], king = Bs[2], h0 = rad.hp, k0 = king.hp; X.hurtE(rad, 100, false); X.hurtE(king, 100, false); return {n:Bs.length, moved, aged, radLost:Math.round(h0 - rad.hp), kingLost:Math.round(k0 - king.hp), tells:Bs.filter(b => b.tell).length};`);
 ok('2 all 12 walk and run their own boss clock for 10 s (no errors)', r.n == 12 && r.moved == 12 && r.aged == 12 && o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).length == 0, [r, o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).slice(0, 2)]);
 ok('2 each takes damage as itself (100 on the Radish = 100; the others by their own armour)', r.radLost == 100 && r.kingLost > 0 && r.kingLost <= 100, [r.radLost, r.kingLost]);
 await o.p.waitForTimeout(500); await o.p.screenshot({path:'/home/claude/scratch/sugar-multiboss.png'});
 r = await S(`const Bs = d.enemies.filter(e => e.k == 'BOSS' && !e.dead), top = d.boss, st0 = d.SV.stats.bosses; d.killE(top); const t2 = d.boss, good = !!(t2 && t2 !== top && !t2.dead); for (const b of Bs.slice(0, 5)) if (!b.dead) d.killE(b); const left = d.enemies.filter(e => e.k == 'BOSS' && !e.dead).length; return {top2:good, left, phase:d.R.phase, counted:d.SV.stats.bosses - st0, topNow:d.boss && !d.boss.dead};`);
 ok('3 when the top one falls another living boss takes the bar; each defeat counts', r.top2 && r.topNow && r.left >= 6 && r.counted >= 6, r);
 r = await S(`const w0 = d.R.wave; d.update(.05); const mid = d.R.phase; d.enemies.filter(e => e.k == 'BOSS' && !e.dead).forEach(b => d.killE(b)); for (let k = 0; k < 80; k++) d.update(.05); return {mid, boss:!!d.boss, after:d.R.phase, wave:d.R.wave - w0};`);
 ok('4 the wave goes on while any boss stands and ends when all are gone', r.mid == 'wave' && !r.boss && (r.after == 'build' || r.wave == 1), r);
 r = await S(`d.startLevel(3, "normal"); d.R.wave = d.wavesOf(3) - 1; d.startWave(); let n = 0, seen = 0; for (let k = 0; k < 3000 && d.R.phase == 'wave'; k++) { d.hero.inv = 9; d.R.keepHP = 500; d.update(.05); const c = d.enemies.filter(e => e.k == 'BOSS' && !e.dead).length; n = Math.max(n, c); seen += c ? 1 : 0; d.enemies.forEach(e => { if (!e.dead && e.k != 'BOSS') d.killE(e); }); } return {n, seen, wave:d.R.wave};`);
 ok('5 an ordinary last wave has exactly one boss on the field (never two)', r.n == 1 && r.seen > 100, r);
 // 6 speed
 r = await S(`d.startLevel(3, "normal"); const out = []; d.SV.spd = 1; for (let k = 0; k < 4; k++) { d.cycleSpeed(); out.push(d.spd()); } d.SV.spd = 25; out.push(d.spd()); return out;`);
 ok('6 a player: the speed button gives 2, 1, 2, 1, and a saved 25 reads as 1', r.join() == '2,1,2,1,1', r);
 await o.p.evaluate(`(()=>{ const WC = window.WLCloud = window.WLCloud || {}; WC.ev = WC.ev || {}; window.__me0 = WC.ev.me; WC.ev.me = () => ({email:'jonah@wilderland.academy', google:true, uid:'t'}); })()`);
 const adm = await S(`return (() => { try { d.SV.spd = 1; d.cycleSpeed(); return d.spd(); } catch (e) { return 'err ' + e.message; } })()`);
 if (adm != 2 && adm != 5) console.log('NOTE admin could not be faked in this test page (' + adm + '): admin speed checks skipped');
 r = await S(`d.SV.spd = 1; const out = []; for (let k = 0; k < 7; k++) { d.cycleSpeed(); out.push(d.spd()); } d.SV.spd = 37; out.push(d.spd()); d.SV.spd = 80; out.push(d.spd()); return out;`);
 const isAdm = r[2] == 10; if (isAdm) { ok('6 an admin: the speed button steps 2, 5, 10, 25, 50, 1, 2; a typed 37 holds; 80 reads as 1', r.join() == '2,5,10,25,50,1,2,37,1', r);
   r = await S(`d.startLevel(3, "normal"); d.startWave(); d.SV.spd = 1; return d.R.wt;`); await o.p.waitForTimeout(1500); const a1 = await S('return d.R.wt'); await S('d.SV.spd = 50; return 1'); const b0 = await S('return d.R.wt'); await o.p.waitForTimeout(1500); const b1 = await S('d.SV.spd = 1; return d.R.wt');
   ok('6 at ×50 the game clock really runs many times faster than at ×1 (as fast as this machine allows)', (b1 - b0) > (a1 - r)*4, {x1:+(a1 - r).toFixed(2), x50:+(b1 - b0).toFixed(2)}); }
 else ok('6 admin speeds (needs the admin account; could not be faked here)', false, r);
 ok('no page errors', o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).length == 0, o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await o.b.close(); process.exit(fails ? 1 : 0); })();
