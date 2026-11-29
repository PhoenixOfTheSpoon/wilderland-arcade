// THE GREAT BALANCE: balance file wired in, fast travel fees, paid outpost repairs, the Treasury
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; });
 const skip = async () => { for (let i=0;i<40;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } }; await skip();
 const PM = 'window.Arcade._dbg.snow().PERM';
 ok('snow-balance.js is loaded and Threat comes from it', await D('return !!window.Arcade.SB && d.p3.THR[2].n == window.Arcade.SB.threat.tiers[2][0] && d.p3.TM.loot[7] == window.Arcade.SB.threat.loot[7]'));
 const fee = await D('return [wm.adm.travelFee(d.p.x + 480, d.p.y), wm.adm.travelFee(d.p.x + 9600, d.p.y)]'); ok('fast travel costs more the further you go', fee[1].flakes > fee[0].flakes && fee[0].flakes >= 60, fee);
 // real travel through the map
 const tr = await D(`const P = ${PM}; P.bank = 1e6; d.W.ways.lake = 1; d.p.x = 55*48; d.p.y = 86*48; d.p3.openMap(true); d.update(.01); const M = d.p3.MAPR, W2 = {x:64, y:64}; const b0 = P.bank; d.p3.mapDown({x:M.x + (W2.x + .5)*M.s, y:M.y + (W2.y + .5)*M.s}); return [Math.round(d.p.x/48), Math.round(d.p.y/48), b0 - P.bank]`);
 ok('touching a waystone on the map moves you there and charges the fee', Math.abs(tr[0] - 64) <= 2 && tr[2] > 0, tr);
 const broke = await D(`const P = ${PM}; P.bank = 0; P.frost = 0; const x0 = d.p.x; d.W.ways.camp = 1; d.p3.openMap(true); d.update(.01); const M = d.p3.MAPR; d.p3.mapDown({x:M.x + 55.5*M.s, y:M.y + 84.5*M.s}); return Math.round(d.p.x - x0)`); ok('no money, no fast travel', broke == 0, broke);
 // Treasury
 await p.keyboard.press('m'); await p.waitForTimeout(100);
 await D(`const P = ${PM}; P.bank = 5000; for (let i = 0; i < 30; i++) d.update(.05); P.frost += 777; for (let i = 0; i < 30; i++) d.update(.05); P.frost -= 300; for (let i = 0; i < 30; i++) d.update(.05);`);
 const tre = await D('const T = wm.adm.treasury(); return T && T.d'); ok('the Treasury counts income and spending today', tre && tre.fi >= 777 && tre.fo >= 300, tre);
 const rows = await D('return d.p3.panel()().rows.map(r => r.n)'); ok('Treasury panel: last hour + today', rows.length >= 2 && /Last hour/.test(rows[0]) && /Today/.test(rows[1]), rows);
 await p.screenshot({path:__dirname + '/treasury.png'}); await p.keyboard.press('Escape');
 // outpost repairs cost Frost Crystals now (a sink), no free repair reward
 const rp = await D(`const P = ${PM}; P.frost = 1e6; P.bank = 1e7; wm.adm.keeps('capture', 2); const st = wm.adm.keeps('state'), K = st.KS[1]; st.K.k[K.id].dmg = 1; d.p.x = K.x; d.p.y = K.y + 150; for (let i = 0; i < 6; i++) d.update(.05); d.foes().filter(f => f.kpr).forEach(f => d.p3.hurtFoeT(f, 1e9, {})); for (let i = 0; i < 10; i++) d.update(.05); const T = d.things().find(t => /Repair/.test(t.n)); const f0 = P.frost; if (T) T.f(); for (let i = 0; i < 6; i++) d.update(.05); return [!!T, f0 - P.frost, wm.adm.keeps('state').K.k[K.id].dmg]`);
 ok('repairing an outpost costs Frost Crystals and fixes it', rp[0] && rp[1] > 0 && !rp[2], rp);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
