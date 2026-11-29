// Dumpling's eye lick: variants, timing, tongue/eye/sheen, admin test stage, boss tells (≥0.6 s, one attack type), camouflage sound position
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const u = await p.evaluate(() => { const DL = window.Arcade.DL, r = {}; r.dur = Object.fromEntries(DL.variants.map(v => [v, +DL.dur(v).toFixed(2)]));
   const st = {}; DL.play(st, 'std', 0, false); const at = t => DL.pose(st, t); r.ant = at(.1); r.mid = at(.42); r.ret = at(.6); r.hold = at(.8); r.gone = at(1.5);
   const sv = {}; DL.play(sv, 'savor', 0, false); r.savorLid = DL.pose(sv, .8).lid;
   r.left = DL.at(0, 0, 300, 0); r.right = DL.at(600, 0, 300, 0); r.far = DL.at(2000, 0, 300, 0); r.ctx = !!(window.Arcade.actx && window.Arcade.actx());
   try { for (const v of DL.variants) DL.sound(v, {vol:.01}); r.snd = true; } catch (e) { r.snd = String(e); }
   const id = {}; let n = 0, sav = 0; for (let t = 0; t < 600; t += .1) { const k = DL.idle(id, t, false); if (k) n++; if (k == 'savor') sav++; } r.idle = [n, sav]; return r; });
 ok('7 variants with the spec lengths (std .9, quick .5, savor 1.6, double 1.3, menace ≥ .6, giant 1.35)', u.dur.std == .9 && u.dur.quick == .5 && u.dur.savor == 1.6 && u.dur.double == 1.3 && u.dur.menace >= .6 && u.dur.giant == 1.35, u.dur);
 ok('anticipation: head tilts, tongue still in', u.ant.tilt > .04 && u.ant.ext == 0, u.ant);
 ok('swipe: tongue out, eye squashes about 20%', u.mid.ext == 1 && u.mid.sq > .15 && u.mid.sq <= .2, u.mid);
 ok('retract is fast with a smear; hold has the wet sheen and a sparkle', u.ret.smear == 1 && u.hold.sheen > .5 && u.hold.spark > 0 && u.gone == null, [u.ret.smear, u.hold.sheen, u.hold.spark, u.gone]);
 ok('slow savor half-closes his eyes', u.savorLid == .5, u.savorLid);
 ok('sound pans toward him and gets quieter far away', u.left.pan < 0 && u.right.pan > 0 && u.far.vol < u.right.vol && u.ctx && u.snd === true, [u.left, u.right, u.far, u.snd]);
 ok('idle: a lick every 6–15 s and a slow savor about once a minute', u.idle[0] >= 40 && u.idle[0] <= 100 && u.idle[1] >= 8 && u.idle[1] <= 13, u.idle);
 // the admin stage: every variant, big, both directions
 for (const [v, s, f, ms] of [['std', 2, 0, 400], ['savor', 4, 1, 1150], ['menace', 2, 0, 620], ['giant', 4, 0, 650]]) { await D(`wm.adm.lickTest('${v}', ${s}, ${f}, 0)`); await p.waitForTimeout(ms); await p.screenshot({path:__dirname + '/lick-' + v + '.png'}); }
 const pl = await D('wm.adm.lickPanel(); return d.p3.panel()().rows.length'); ok('admin lick test panel lists size, facing, sound + 7 variants', pl == 10, pl); await p.keyboard.press('Escape');
 // live fight: menacing lick before every ring (≥ 0.6 s), lick SOUND while camouflaged from where he is
 const D2 = s => p.evaluate('(()=>{ const wm = window.Arcade._dbg.snow().wm(); const d = wm.dbg(); const ST = window.Arcade.SAGA.story; '+s+' })()');
 const skip = async () => { for (let i=0;i<40;i++){ if (!(await D2('return !!d.dlg()'))) break; await D2('d.nextLine()'); await p.waitForTimeout(25); } };
 await D2('wm.adm.chapter(6)'); await skip(); await D2('ST.adm.fight(4)'); await skip(); await D2('d.p.y -= 140'); for (let i=0;i<30;i++){ await p.waitForTimeout(150); await skip(); if (await D2('return !!d.bossNow()')) break; }
 await p.evaluate(() => { window.Arcade.dumpMech = null; const DL = window.Arcade.DL, s0 = DL.sound; window.__snd = []; DL.sound = (v, o) => { const d0 = window.Arcade._dbg.snow().wm().dbg(), B0 = d0.bossNow(); window.__snd.push({v, pan:o && o.pan, side:B0 ? Math.sign(B0.x - d0.p.x) : 0}); };
   const wm = window.Arcade._dbg.snow().wm(), d = wm.dbg(); window.__ev = []; let last = null, rg = 0; window.__iv = setInterval(() => { const B = d.bossNow(); if (!B) return; const v = B.lk && B.lk.v;
     if (v == 'menace' && B.lk.t0 !== last) { last = B.lk.t0; window.__ev.push(['m', performance.now()]); } if (rg == 1 && !B.rgT) window.__ev.push(['fire', performance.now()]); rg = B.rgT ? 1 : 0; }, 20); });
 await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/lick-boss.png'});
 await p.waitForTimeout(9000); const ev = await p.evaluate(() => { clearInterval(window.__iv); return window.__ev; });
 const pairs = []; for (let i = 0; i < ev.length; i++) if (ev[i][0] == 'fire') { const m = [...ev.slice(0, i)].reverse().find(e => e[0] == 'm'); pairs.push(m ? Math.round(ev[i][1] - m[1]) : -1); }
 ok('menacing lick warns before every ring attack, at least 0.6 s ahead', pairs.length >= 2 && pairs.every(ms => ms >= 600 && ms < 1400), pairs);
 const cm = await D2('const B = d.bossNow(); B.cm = 0; B.cs = 0; window.__snd = []; return 1'); await p.waitForTimeout(800);
 const cs = await D2('const B = d.bossNow(); return {snd:window.__snd.slice(), side:Math.sign(B.x - d.p.x), camo:B.camo}');
 ok('camouflaged: the lick sound plays, panned toward where he really is', cs.snd.length >= 1 && cs.snd[0].v == 'quick' && cs.snd.every(q => Math.sign(q.pan || 0) == q.side || Math.abs(q.pan) < .02), cs);
 const E2 = errs.filter(e => !e.includes('Failed to load')); ok('no page errors', E2.length == 0, E2.slice(0, 3)); await b.close(); })();
