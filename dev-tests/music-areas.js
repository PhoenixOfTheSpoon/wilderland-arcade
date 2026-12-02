// COMPOSED AREA MUSIC (music-areas.js): the first Kingdom regions play a written track of their own, never the playlist, and boss music still takes over
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world, app} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:{econV:5, achV:2, founderChk:1}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const ar = await p.evaluate(() => window.WLMusic.areas()); ok('twelve written tracks, each 32 bars or longer, each with its own name', ar.length >= 12 && ar.every(q => q.bars >= 32 && q.n) && new Set(ar.map(q => q.n)).size == ar.length && !ar.some(q => /Hex Pup/i.test(q.n)), ar);
 const map = await p.evaluate(() => ['camp', 'meadow', 'forest', 'lake', 'peak', 'caves', 'pass', 'castle', 'aurora', 'coast', 'ruins', 'yeti', 'hall'].map(r => window.WLMusic.areaFor(r))); ok('Camp Cocoa, the Meadows, the Forest and the Lake each map to their own track; other regions keep the old tune for now', map.slice(0, 4).join() == 'kd_camp,kd_meadow,kd_forest,kd_lake' && map[4] === '' && map.slice(5).join() == 'kd_caves,kd_pass,kd_shadow,kd_aurora,kd_coast,kd_ruins,kd_yeti,kd_hall', map);
 await p.evaluate(() => { localStorage.setItem('wl-music-track', 'playlist'); }); await p.mouse.click(300, 300);
 await world(); await D('wm.adm.tutorial("skip")'); await p.waitForTimeout(600);
 const st = async () => p.evaluate(() => ({...window.WLMusic._state(), a:window.WLMusic._area()}));
 const s1 = await st(); ok('in the Kingdom at Camp Cocoa the mood is the camp track and the written-track player is on (not the playlist)', s1.mood == 'kd_camp' && s1.tk == 'chip' && s1.a.on, s1);
 await p.waitForTimeout(1500); const s1b = await st(); ok('the track is actually advancing', s1b.a.name == 'kd_camp' && s1b.a.step > 0, s1b.a);
 await p.evaluate(() => window.WLMusic.mood('kd_lake')); await p.waitForTimeout(700); const s2 = await st(); ok('changing region switches to that region’s track from its start', s2.a.name == 'kd_lake' && s2.a.on, s2.a);
 await p.evaluate(() => window.WLMusic.flags({boss:true})); await p.waitForTimeout(300); const s3 = await st(); ok('a boss fight still switches to the boss music', !s3.a.on && s3.a.mood == 'boss', s3.a);
 await p.evaluate(() => window.WLMusic.flags({boss:false})); await p.waitForTimeout(300); const s4 = await st(); ok('and the area track comes back afterwards', s4.a.on && s4.a.mood == 'kd_lake', s4.a);
 await p.evaluate(() => window.WLMusic.mood('reg_pine')); await p.waitForTimeout(300); const s5 = await st(); ok('a region without a written track yet still plays its old tune', !s5.a.on && s5.mood == 'reg_pine', s5.a);
 const src = require('fs').readFileSync(__dirname + '/../music-areas.js', 'utf8'); ok('no emojis in the new file', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(src));
 const bad = errs.filter(e => !e.includes('Failed to load')); ok('no errors', bad.length == 0, bad.slice(0, 3)); await b.close(); })();
