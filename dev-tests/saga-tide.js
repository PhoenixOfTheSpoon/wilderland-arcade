// Tidewarden (sg_tide) must stay down after it dies (Jonah Dec 15: "the tidewarden insta respawns after dying").
const L = require('./lib.js');
(async () => { const {b, p, errs, D, world} = await L.start(); let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; });
 const skip = async () => { for (let i = 0; i < 40; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(30); } };
 await D('wm.adm.chapter(6);'); await skip();
 // put the saga at "Defeat the Tidewarden" and walk to the lair
 const setup = await D(`const ST = SG.SV; ST.ch = 2; ST.step = 3; SG.enter('sunken', 0, true); return ST.ch + ':' + ST.step + ' ' + ((d.goal()||{}).n||'');`);
 console.log('setup', setup); await skip(); await p.waitForTimeout(600);
 await D('const g = d.goal(); if (g) { d.p.x = g.x; d.p.y = g.y + 120; }');
 let bn = null; for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); await skip(); bn = await D('const B = d.bossNow(); return B ? B.k : null'); if (bn) break; }
 ok(bn == 'sg_tide', 'the Tidewarden wakes at its lair (' + bn + ')');
 // a real fight: many hits through all four phases (with the stun windows the phases ask for)
 for (let i = 0; i < 400; i++) { const r = await D('const B = d.bossNow(); if (!B || B.k != "sg_tide") return "gone"; B.stunT = 1; d.hurtBoss(B.max/25, {mine:1, chg:1, x:B.x, y:B.y}); return B.ph + " " + Math.round(B.hp) + " " + Math.round(B.y);'); if (i % 8 == 0 || r == 'gone') console.log(' hit', i, r); if (r == 'gone') break; await p.waitForTimeout(60); await skip(); }
 const after = await D('return JSON.stringify({down:!!(d.W.down && d.W.down.sg_tide), step:SG.SV.step, boss:(d.bossNow()||{}).k||null})').catch(e => 'ERR ' + e.message);
 console.log('after kill', after);
 let back = null; for (let i = 0; i < 30; i++) { await p.waitForTimeout(150); await skip(); back = await D('const B = d.bossNow(); return B ? B.k : null'); if (back == 'sg_tide') break; }
 ok(back != 'sg_tide', 'the Tidewarden does not come back (' + back + ')');
 console.log('errors', JSON.stringify(errs.filter(e => !/Failed to load/.test(e)).slice(0, 8)));
 await b.close(); process.exit(fails ? 1 : 0); })();
