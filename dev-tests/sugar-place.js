// Sugar Siege · placement (23t): extra spots at good places (after the old ones), build anywhere (max 6, saved), combo bonuses, old saved runs still load.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), PL = window.WLSugar.place, X = window.WLSugar.X; ' + s + ' })()');
 // the old spots are unchanged and come first in every level; the new ones are extra
 const sp = await S(`const out = []; for (let n = 1; n <= 24; n++) { const keep = window.WLSugar.place; window.WLSugar.place = null; const old = d.genLevel(n); window.WLSugar.place = keep; const now = d.genLevel(n);
   const same = old.spots.every((s, i) => now.spots[i] && now.spots[i].x == s.x && now.spots[i].y == s.y); out.push({n, old:old.spots.length, extra:now.spots.length - old.spots.length, same}); } return out;`);
 ok('every level keeps its old spots in the same order', sp.every(r => r.same), sp.filter(r => !r.same));
 ok('every level gets 2+ extra spots at bends and bridges', sp.every(r => r.extra >= 2), sp.map(r => r.extra).join(','));
 // an old saved run (fewer spots) still loads with its buildings in place
 const old = await S(`for (let k = 1; k < 9; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(5, 'normal'); d.R.coins = 9999; const i = d.L.spots.findIndex(s => !s.good && s.opts.includes('sprinkle')); d.build(i, 'sprinkle');
   const run = JSON.parse(JSON.stringify(d.R)); const keep = window.WLSugar.place; window.WLSugar.place = null; const oldN = d.genLevel(5).spots.length; window.WLSugar.place = keep; run.spots.length = oldN;
   d.startLevel(5, 'normal', run); return {i, t:d.R.spots[i] && d.R.spots[i].t, len:d.R.spots.length, spots:d.L.spots.length};`);
 ok('an old saved run loads with its tower where it was', old.t == 'sprinkle' && old.len == old.spots, old);
 // build anywhere
 const any = await S(`d.startLevel(5, 'normal'); d.R.coins = 99999; const L = d.L; let tile = null; for (let y = 1; y < 21 && !tile; y++) for (let x = 8; x < 34; x++) if (PL.canPlace(X, x, y)) { tile = {x, y}; break; }
   const onPath = [...L.path][5], px = onPath % d.GW, py = Math.floor(onPath/d.GW);
   d.hero.x = (tile.x + .5)*32; d.hero.y = (tile.y + .5)*32; return {tile, pathOk:PL.canPlace(X, px, py)};`);
 ok('you can not build on the path itself', !any.pathOk);
 await p.keyboard.press('e'); ok('E on open grass next to the path opens "Build here"', await S('return d.panel() && d.panel().k') == 'place');
 const made = await S(`const t = ${JSON.stringify(any.tile)}; const i = PL.add(X, t.x, t.y); d.build(i, 'gumball'); d.setScr('play'); return {i, t:d.R.spots[i] && d.R.spots[i].t, custom:d.R.custom.length};`);
 ok('your own spot holds a building', made.t == 'gumball' && made.custom == 1, made);
 const back = await S(`const run = JSON.parse(JSON.stringify(d.R)); d.startLevel(5, 'normal', run); const i = ${made.i}; return {t:d.R.spots[i] && d.R.spots[i].t, x:d.L.spots[i].x, custom:!!d.L.spots[i].custom};`);
 ok('it comes back after a reload', back.t == 'gumball' && back.x == any.tile.x && back.custom, back);
 const max = await S(`let n = PL.count(d.R); for (let y = 1; y < 21; y++) for (let x = 8; x < 34; x++) if (PL.add(X, x, y) >= 0) n++; return {n, more:PL.canPlace(X, 20, 10)};`);
 ok('24v: no limit on your own spots any more (was 6)', max.n > 100, max);
 // combos
 const cb = await S(`d.startLevel(9, 'normal'); d.R.coins = 99999; const L = d.L; const pair = (a, b2) => { for (const s of L.spots) for (const o of L.spots) if (s !== o && !s.gate && !o.gate && Math.hypot(s.px - o.px, s.py - o.py) <= PL.NEAR && !d.R.spots[s.i] && !d.R.spots[o.i]) return [s.i, o.i]; return null; };
   const [a, g2] = pair(); d.R.spots[a] = {t:'sprinkle', lv:1, br:null, hp:50}; const alone = X.bStats(d.R.spots[a]).dmg; d.R.spots[g2] = {t:'ginger', lv:1, br:null, hp:50}; const cheer = X.bStats(d.R.spots[a]).dmg;
   d.R.spots[g2] = {t:'rock', lv:1, br:null, hp:50}; const magic = X.bStats(d.R.spots[a]).magic; d.R.spots[a] = {t:'gumball', lv:1, br:null, hp:50}; d.R.spots[g2] = {t:'syrup', lv:1, br:null, hp:50}; const sticky = X.bStats(d.R.spots[a]).sticky;
   return {up:+(cheer/alone).toFixed(2), magic, sticky, names:PL.combo(d.R.spots[a], a, null, X).map(c => c.n)};`);
 ok('Cookie Cheer: +12% damage next to a Gingerbread House', cb.up == 1.12, cb);
 ok('Crystal Sprinkles and Sticky Splash work', cb.magic == 1 && cb.sticky == 1, cb);
 await S(`d.R.coins = 99999; d.startWave(); for (let k = 0; k < 40; k++) d.update(0.05);`); await p.waitForTimeout(400);
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
