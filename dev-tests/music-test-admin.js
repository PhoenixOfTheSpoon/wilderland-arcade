// ADMIN MUSIC TEST (snow-music-test.js): the Kingdom admin can list and play any Kingdom track; back to normal re-asserts the region's tune; arcade-wide tracks are not in the Kingdom's list
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:{econV:5, achV:2, founderChk:1}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await p.mouse.click(300, 300); await world(); await D('wm.adm.tutorial("skip")'); await p.waitForTimeout(800);
 const l = await D(`const names = wm.adm.music('list'); const ids = window.Arcade.snowMusicTest.list().map(q => q.id); return {n:names.length, ids}`);
 ok('the list has every Kingdom track and none of the arcade-wide ones (floor, action, puzzle, space, mines, calm, Sugar Siege, last life)', l.n >= 50 && !l.ids.some(q => /^(floor|action|puzzle|space|mines|calm|ss_|danger)/.test(q)) && l.ids.includes('kd_shrine') && l.ids.includes('fr_oldk') && l.ids.includes('boss_loki'), {n:l.n});
 const pl = await D(`const i = window.Arcade.snowMusicTest.list().findIndex(q => q.id == 'kd_shrine') + 1; const r = wm.adm.music(i); for (let k = 0; k < 120; k++) wm.frame(.0167); return {r, mood:window.WLMusic._area().mood}`); await p.waitForTimeout(500);
 ok('playing a number plays that track, and the game does not switch it back while you stand still', pl.r == 'kd_shrine' && pl.mood == 'kd_shrine', pl);
 const bk = await D(`const r = wm.adm.music(0); for (let k = 0; k < 30; k++) wm.frame(.0167); return {r, mood:window.WLMusic._area().mood}`);
 ok('0 goes back to the area’s own music (Camp Cocoa here)', bk.r == 'normal' && bk.mood == 'kd_camp', bk);
 const big = await D(`return wm.adm.music(999)`); ok('a number past the end plays the last track and does not break', typeof big == 'string', big); await D(`wm.adm.music(0); return 1`);
 const src = require('fs').readFileSync(__dirname + '/../games-more3.js', 'utf8'), rows = [...src.matchAll(/label:'(Kingdom: Music test[^']*)'/g)].map(q => q[1]); ok('two admin rows, both under the Kingdom’s own admin list, no emojis in them', rows.length == 2 && rows.every(r => !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(r)), rows);
 const bad = errs.filter(e => !e.includes('Failed to load')); ok('no errors', bad.length == 0, bad.slice(0, 3)); await b.close(); })();
