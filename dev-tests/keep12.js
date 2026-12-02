// Castle part 6: the level-12 keep has its own outside drawing (snow-castle-keep12.js)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world();
 const r = await p.evaluate(() => { const A = window.Arcade, K = A.snowKeep12, shot = (T, low, off) => { const c = document.createElement('canvas'); c.width = 500; c.height = 520; const g = c.getContext('2d'); const keep = K.draw; if (off) K.draw = () => false; A.snowCastle.keep(g, 250, 460, T, 1.2, low); K.draw = keep; const d = g.getImageData(0, 0, 500, 520).data; let l = 999, rr = -999, top = 999, bot = -999, n = 0, sum = 0; for (let y = 0; y < 520; y++) for (let x = 0; x < 500; x++) { const i = (y*500 + x)*4; if (d[i + 3] > 60) { n++; sum = (sum + d[i]*3 + d[i + 1]*5 + d[i + 2]*7 + i) % 1000003; if (x < l) l = x; if (x > rr) rr = x; if (y < top) top = y; if (y > bot) bot = y; } } return {l:l - 250, r:rr - 250, top:top - 460, bot:bot - 460, n, sum}; };
   return {box:K.BOX, new12:shot(11, true), old12:shot(11, true, true), lv11:shot(10, true), lv11b:shot(10, true, true)}; });
 ok('level 12 draws the new keep (different from the old stretched one)', r.new12.n > 8000 && r.new12.sum != r.old12.sum, [r.new12.n, r.old12.n]);
 ok('it stays inside its box, so the name tag and everyone in front of the keep are not covered', r.new12.l >= r.box.l && r.new12.r <= r.box.r && r.new12.top >= r.box.top && r.new12.bot <= 20, r.new12);
 ok('it is no wider than the old level-12 keep was, give or take a few pixels', r.new12.r - r.new12.l <= (r.old12.r - r.old12.l) + 24, [r.new12.r - r.new12.l, r.old12.r - r.old12.l]);
 ok('levels 1 to 11 still use the growing keep, untouched', r.lv11.sum == r.lv11b.sum);
 await D('wm.adm.tutorial("skip"); d.W.met = 1; d.W.base.tier = 11; d.p.x = 57.5*48; d.p.y = 96.4*48; d.foes().length = 0; for (let i = 0; i < 6; i++) wm.frame(.05)');
 await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); await p.waitForTimeout(200); await p.screenshot({path:__dirname + '/art/keep12.png'});
 ok('the world runs with a level-12 castle and the door still opens the keep', await D('const t = wm.dbg().p3.thingsNow().filter(q => /Lv 12/.test(q.n)); return t.length == 1'));
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.filter(e => !e.includes('Failed to load')).slice(0, 3)); await b.close(); })();
