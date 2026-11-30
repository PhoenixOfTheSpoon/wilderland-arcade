// The Shady Dude: spawns, deals (25% blessing / 75% curse), permanent, triple to remove, effects hook in, survives reload
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 await D('d.p.x = 150*48; d.p.y = 150*48; d.foes().length = 0; for (let i = 0; i < 5; i++) d.update(.05);');
 const sm = await D('return [wm.adm.shady("summon"), wm.adm.shady("state").here]'); ok('the Shady Dude can turn up out in the wild', sm[0] && sm[1], sm);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/shady.png'});
 const base = await D('const X = d.p3.X; return {hp:X.maxHp(), spd:X.spd(), st:wm.dbg().p3.SH ? d.p3.SH() && 0 || (d.p3.stSet(1e9), d.p3.stGet()) : 0}');
 const poor = await D(`const PM = window.Arcade._dbg.snow().PERM; PM.frost = 10; PM.bank = 10; wm.adm.shady('panel'); const r = d.p3.panel()().rows[0]; return [r.ok, r.btn]`); ok('too poor: the deal button is locked and shows the insane price', !poor[0] && /50(\.0)?K/i.test(poor[1]), poor);
 const deal = await D(`const PM = window.Arcade._dbg.snow().PERM; PM.frost = 1e7; PM.bank = 1e10; const f0 = PM.frost; d.p3.panel()().rows[0].fn(); const s = wm.adm.shady('state'); return {paid:f0 - PM.frost, n:s.n, k:Object.keys(s.boons), next:s.price.frost}`);
 ok('a deal costs 50,000 🔷, gives one permanent boon, and doubles the price', deal.paid == 50000 && deal.n == 1 && deal.k.length == 1 && deal.next == 100000, deal);
 const odds = await D(`const B = d.p3 && wm.adm.shady('keys'); wm.adm.shady('clear'); let good = 0; const N = 4000; const S = d.W.shady; for (let i = 0; i < N; i++) { const k = wm.adm.shady('deal'); if (['heart','rich','swift','might','lungs'].includes(k)) good++; S.boons = {}; } S.n = 1; return good/N`);
 ok('about 25% blessings, 75% curses', odds > .21 && odds < .29, odds);
 await D(`wm.adm.shady('clear'); wm.adm.shady('add', 'heart'); wm.adm.shady('add', 'swift'); wm.adm.shady('add', 'lungs');`);
 const up = await D('const X = d.p3.X; return {hp:X.maxHp(), spd:X.spd(), st:wm.dbg().p3.SH ? d.p3.SH() && 0 || (d.p3.stSet(1e9), d.p3.stGet()) : 0}'); ok('blessings: more hearts, speed and stamina', up.hp > base.hp && up.spd > base.spd*1.1 && up.st > base.st, [base, up]);
 await D(`wm.adm.shady('clear'); wm.adm.shady('add', 'glass'); wm.adm.shady('add', 'slow'); wm.adm.shady('add', 'butter');`);
 const dn = await D('const X = d.p3.X; return {spd:X.spd(), hp:X.maxHp()}'); ok('curses: slower (hearts back to normal)', dn.spd < base.spd && dn.hp == base.hp, [base, dn]);
 const fz = await D(`window.Arcade.immortal = false; d.p.ammo = 9999; let fiz = 0; const n0 = d.ballsArr ? 0 : 0; for (let i = 0; i < 400; i++) { const a0 = d.p.ammo, b0 = d.p3.ballsArr().length; d.p3.throwAt(d.p.x + 100, d.p.y, 0); if (d.p3.ballsArr().length == b0 && d.p.ammo < a0) fiz++; d.p3.ballsArr().length = 0; } window.Arcade.immortal = true; return fiz/400`);
 ok('Butterfingers: about 1 in 10 throws fizzle', fz > .05 && fz < .16, fz);
 const rm = await D(`const PM = window.Arcade._dbg.snow().PERM; PM.frost = 1e7; PM.bank = 1e10; d.W.shady.boons.glass.paid = [{frost:50000, flakes:5e6}]; wm.adm.shady('panel'); const r = d.p3.panel()().rows.find(r => /Glass Bones/.test(r.n)); const f0 = PM.frost; r.fn(); return [f0 - PM.frost, !!d.W.shady.boons.glass]`);
 ok('removing one costs triple what you paid', rm[0] == 150000 && !rm[1], rm);
 const pr = await D(`const PM = window.Arcade._dbg.snow().PERM; PM.frost = 1e7; PM.bank = 1e10; wm.adm.shady('clear'); wm.adm.shady('add', 'swift'); wm.adm.shady('add', 'slow'); const X = d.p3.X, both = X.spd(); wm.adm.shady('panel'); const rows = d.p3.panel()().rows; const bl = rows.find(r => /Quick Paws/.test(r.n)), cu = rows.find(r => /Heavy Boots/.test(r.n)); cu.fn(); return {blessBtn:!!bl.btn, both, after:X.spd(), left:Object.keys(d.W.shady.boons)}`);
 ok('blessings have no remove button; opposite pair held together; remove the curse → full blessing', !pr.blessBtn && pr.both < 1.02 && Math.abs(pr.after - 1.15) < .01 && pr.left.join() == 'swift', pr);
 const bc = await D(`wm.adm.shady('clear'); for (const k of ['heart', 'swift', 'might']) wm.adm.shady('add', k); const r = wm.adm.shady('deal', true); wm.adm.shady('add', 'heart'); const X = d.p3.X; return {r, n:Object.keys(d.W.shady.boons).length, heartMul:+(X.maxHp()).toFixed(2)}`);
 ok('blessings: max 3, a lucky roll at the max gives nothing, the same blessing never stacks', bc.r == null && bc.n == 3 && bc.heartMul == 6, bc);
 const cs = await D(`wm.adm.shady('clear'); const X = d.p3.X; wm.adm.shady('add', 'slow'); wm.adm.shady('add', 'slow'); const two = X.spd(); for (let i = 0; i < 4; i++) wm.adm.shady('add', 'numb'); const six = X.spd(); for (let i = 0; i < 6; i++) wm.adm.shady('add', 'slow'); const lots = X.spd(); for (let i = 0; i < 9; i++) wm.adm.shady('add', 'butter'); let f = 0; for (let i = 0; i < 2000; i++) if (d.p3.SH && wm.dbg().p3 && window.__x) f++; return {two:+two.toFixed(3), six:+six.toFixed(3), lots:+lots.toFixed(3), slowN:d.W.shady.boons.slow.n}`);
 ok('curses stack (same and similar) but stop at 50%', cs.two < .78 && cs.two > .76 && cs.six > .5 && cs.six < .6 && cs.lots == .5 && cs.slowN == 8, cs);
 const cr = await D(`for (let i = 0; i < 200; i++) wm.adm.shady('deal', false); const b = d.W.shady.boons; const X = d.p3.X; return {spd:+X.spd().toFixed(2), keys:Object.keys(b).length}`);
 ok('once every curse kind is at 50%, more curses do nothing more', cr.spd == .5, cr);
 const r1 = await D(`const PM = window.Arcade._dbg.snow().PERM; PM.frost = 1e9; PM.bank = 1e12; const n0 = d.W.shady.boons.slow.n; wm.adm.shady('panel'); d.p3.panel()().rows.find(r => /Heavy Boots/.test(r.n)).fn(); return [n0, d.W.shady.boons.slow.n]`);
 ok('removing a stacked curse takes off one at a time', r1[1] == r1[0] - 1, r1);
 await D(`wm.adm.shady('clear'); wm.adm.shady('add', 'slow'); wm.adm.shady('add', 'butter');`);
 await p.keyboard.press('Escape');
 await D('d.p3.save();'); await p.keyboard.press('Escape'); await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await world(); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const rl = await D('return Object.keys(wm.adm.shady("state").boons)'); ok('blessings and curses survive a reload', rl.includes('slow') && rl.includes('butter') && !rl.includes('glass'), rl);
 const tm = await D(`wm.adm.shady('summon'); const s = d.W.shady; for (let i = 0; i < 100; i++) d.update(1); return [wm.adm.shady('state').here, s.next > 300]`); ok('he leaves after 90 s and comes back 8–12 min later', !tm[0] && tm[1], tm);
 const E2 = errs.filter(e => !e.includes('Failed to load')); ok('no page errors', E2.length == 0, E2.slice(0, 3)); // 17h: pay 5,000 snowflakes at the Supply Post to call him beside the stall
 { const r = await D(`wm.adm.shady('clear'); const P = window.Arcade._dbg.snow().PERM; P.bank = 100; wm.adm.shop('tp'); wm.adm.shop('open'); const row = () => wm.dbg().p3.panel()().rows.find(q => /Shady Dude/.test(q.n)); const poor = row().ok; P.bank = 12000; const rich = row().ok; row().fn(); const st = wm.adm.shady('state'), sp = wm.adm.shop('state').spot;
     const T = wm.dbg().p3.thingsNow().find(q => q.n == 'Deal'); return {poor, rich, here:st.here, bank:P.bank, near:T ? Math.round(Math.hypot(T.x - sp.x, T.y - sp.y)) : -1, again:(wm.adm.shop('open'), wm.dbg().p3.panel()().rows.find(q => /Shady Dude/.test(q.n)).ok)}`);
   ok('Supply Post: can’t call him without 5,000 snowflakes', r.poor === false, r); ok('paying 5,000 snowflakes brings him right beside the stall', r.rich && r.here && r.bank == 7000 && r.near > 0 && r.near < 140, r); ok('you can’t pay twice while he is here', r.again === false); }
 await b.close(); })();
