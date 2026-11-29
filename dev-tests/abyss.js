// The Abyssal Descent: rewards ×4 per floor, 15× damage, no cap, one life, no hourglasses, telegraphed melee, big numbers stay finite
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = false; }); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const AD = (k, ...a) => D(`return wm.adm.abyss(${JSON.stringify(k)}, ...${JSON.stringify(a)})`);
 const pays = await D('const A2 = window.Arcade.snowAbyss; return [1, 2, 3, 5].map(n => A2.pay(n))');
 ok('F1 1,000 + 10,000 · F2 4,000 + 40,000 · F3 16,000 + 160,000 · F5 256,000 + 2,560,000', JSON.stringify(pays) == JSON.stringify([{frost:1000, flakes:10000}, {frost:4000, flakes:40000}, {frost:16000, flakes:160000}, {frost:256000, flakes:2560000}]), pays);
 const deep = await D('const A2 = window.Arcade.snowAbyss; return [30, 200, 600, 5000].map(n => { const q = A2.pay(n); return [isFinite(q.frost) && !isNaN(q.frost), A2.fmt(q.frost)]; }).concat([[A2.fmt(1234), A2.fmt(4.5e6), A2.fmt(7.8e9), A2.fmt(2.5e18), A2.fmt(Infinity), A2.fmt(NaN)]])');
 ok('deep floors stay finite and short (K, M, B, e-notation)', deep.slice(0, 4).every(q => q[0]) && !JSON.stringify(deep).includes('Infinity') && !JSON.stringify(deep).includes('NaN'), deep);
 // start
 const PM = 'window.Arcade._dbg.snow().PERM';
 await AD('abyss', 1); for (let i=0;i<5;i++) await D('d.update(.05)'); let s = await AD('abyState');
 ok('a run starts on Abyss Floor 1 with 15× damage and no hourglasses', s && s.n == 1 && s.dmgX == 15 && s.hg == 0 && s.plan && !/Endless/.test(s.plan), s);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/abyss-f1.png'});
 const r1 = await D(`const P = ${PM}; const f0 = P.frost, b0 = P.bank; wm.adm.abyss('abyClear'); return [P.frost - f0, P.bank - b0]`); ok('clearing F1 pays exactly 1,000 🔷 + 10,000 ❄', r1[0] == 1000 && r1[1] == 10000, r1);
 const r2 = await D(`const P = ${PM}; const f0 = P.frost, b0 = P.bank; wm.adm.abyss('abyClear'); return [P.frost - f0, P.bank - b0]`); ok('clearing F2 pays exactly 4,000 🔷 + 40,000 ❄', r2[0] == 4000 && r2[1] == 40000, r2);
 ok('no hourglasses on later floors either', (await AD('abyState')).hg == 0);
 // 15× damage, not capped
 const dm = await D('d.p.max = 100; d.p.hp = 100; d.p.inv = 0; d.p.shieldT = 0; d.p.over = 0; d.p3.hurtMe(1); return 100 - d.p.hp'); ok('a 1-damage hit takes 15 hearts (or 20% if that is more)', dm == 20, dm);
 const big = await D('d.p.max = 20; d.p.hp = 20; d.p.inv = 0; d.p.over = 0; d.p3.hurtMe(1); return 20 - d.p.hp'); ok('…and is not limited to 40% of your hearts', big > 8, big);
 const floor = await D('d.p.max = 200; d.p.hp = 200; d.p.inv = 0; d.p.over = 0; d.p3.hurtMe(1); return 200 - d.p.hp'); ok('a big heart pool doesn’t save you: every hit takes at least 20%', floor >= 40, floor);
 const ahc = await D('d.p.max = 100; d.p.hp = 50; d.p.inv = 9; d.update(.05); const h0 = d.p.hp; for (let i = 0; i < 20; i++) { d.p.hp += 1; d.update(.05); } d.p.inv = 0; return d.p.hp - h0'); ok('healing in the Abyss is cut by 80%', ahc <= 5, ahc);
 // telegraphed melee
 await D('d.p.max = d.p.hp = 400; d.p.inv = 0; d.update(.05);');
 const tele = await D(`const k = Object.keys(window.Arcade._snowFOE ? window.Arcade._snowFOE() : {}).length; d.foes().length = 0; const FK = ['goon', 'wolf', 'r_skel', 'r_guard'].find(q => true); d.p3.spawnFoe('r_skel', d.p.x + 24, d.p.y); const f = d.foes()[d.foes().length - 1]; f.cool = 0; d.p.inv = 0; const hp0 = d.p.hp; d.update(.05); const w = f.wind; for (let i = 0; i < 4; i++) { d.p.x = d.p.x; d.update(.05); } const mid = hp0 - d.p.hp; for (let i = 0; i < 12; i++) d.update(.05); return [w, mid, hp0 - d.p.hp]`);
 ok('melee enemies wind up (red ring) before they hit', tele[0] > 0 && tele[1] == 0, tele);
 await p.waitForTimeout(100); await p.screenshot({path:__dirname + '/abyss-ring.png'});
 // one life: knocked out ends the run, rewards kept
 const before = await D(`return ${PM}.frost`);
 await D('d.foes().length = 0; d.p.max = 10; d.p.hp = 10; d.p.inv = 0; d.p.over = 0; d.p3.hurtMe(5); for (let i = 0; i < 80; i++) d.update(.05);');
 for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const after = await D(`return [${PM}.frost, wm.adm.abyss('abyState'), d.p.dmgX | 0, d.p.noCap | 0, Math.round(d.p.x/48), Math.round(d.p.y/48), d.W.rs.abyBest, d.W.rs.run]`);
 ok('one life: knocked out ends the run, you keep the rewards, back at camp', after[0] == before && after[1] == null && after[2] == 0 && after[3] == 0 && Math.abs(after[4] - 44) < 4 && after[6] == 2 && after[7] == null, after);
 // stacked modifiers every 10 floors
 await AD('abyss', 11); s = await AD('abyState'); ok('from floor 11, one modifier sticks for the run', s.mods.length == 1, s.mods);
 await AD('abyss', 31); s = await AD('abyState'); ok('floor 31: three modifiers', s.mods.length == 3, s.mods);
 const np = await AD('abyNextPay'); ok('admin: next floor’s rewards', np.n == 31 && np.frost > 1e18, np);
 const god = await AD('abyGod'); await D('d.p.hp = 1; d.update(.05)'); ok('admin: god mode keeps you at full hearts', god && (await D('return d.p.hp == d.p.max')));
 await AD('abyGod'); await D("wm.adm.abyss('abyss', 1)");
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
