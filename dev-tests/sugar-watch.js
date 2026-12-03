// 24e: admin can be in a player's Sugar Siege game (ssLive snapshot stream) + speed capped at 2x
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 let r = await S(`d.SV.spd = 50; const a = d.spd(); d.cycleSpeed(); const b = d.spd(); d.cycleSpeed(); return {a, b, c:d.spd()}`);
 ok('speed-up stops at 2x (an old 50x save goes back to 1x)', r.a == 1 && r.b == 2 && r.c == 1, r);
 // the "player": level 3 mid-wave with buildings
 r = await S(`for (let k = 1; k < 6; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(3, 'normal'); d.R.coins = 5000; const i = d.L.spots.findIndex(s => s.opts.includes('sprinkle')); d.build(i, 'sprinkle'); const j = d.L.spots.findIndex((s, k) => s.opts.includes('melee') && !d.R.spots[k]); d.build(j, 'melee'); d.startWave(); for (let k = 0; k < 200; k++) d.update(.05);
   window.__snap = d.snapOf(); window.__pc = d.R.coins; return {len:window.__snap.length, e:d.enemies.length, q:d.troops.length, i}`);
 ok('a player game makes a small snapshot', r.len > 500 && r.len < 190000 && r.e > 0, r);
 // the "admin": own run on level 5, then watch
 r = await S(`window.__sent = []; window.WLCloud = window.WLCloud || {}; let cb = null; window.WLCloud.ssLive = {put:() => Promise.resolve(), watch:(u, f) => { cb = f; window.__cb = f; return () => { cb = null; }; }}; window.WLCloud.sugarCmd = c => { window.__sent.push(c); return Promise.resolve(); };
   d.startLevel(5, 'normal'); d.R.coins = 777; const own = JSON.stringify(d.R.spots); window.__own = own; d.enterWatch('uidX', 'Maverick'); window.__cb({s:window.__snap}); for (let k = 0; k < 30; k++) d.update && 0; return {lvl:d.R.n, coins:d.R.coins, pc:window.__pc, en:d.enemies.length, watching:!!d.WV}`);
 ok('watching shows the player\'s level, coins and enemies', r.watching && r.lvl == 3 && r.coins == r.pc && r.en > 0, r);
 await p.waitForTimeout(1500);
 r = await S(`const i = d.L.spots.findIndex((s, k) => s.opts.includes('gumball') || s.opts.includes('sprinkle')) ; const free = d.L.spots.findIndex((s, k) => !d.R.spots[k] && s.opts.includes('sprinkle')); const c0 = d.R.coins; d.build(free, 'sprinkle'); d.startWave(); return {sent:window.__sent.map(c => c.cmd + ':' + (c.a || '')), coinsSame:d.R.coins == c0, spotStill:!d.R.spots[free]}`);
 ok('building or starting a wave while watching sends it to the player (nothing changes locally)', r.sent.some(x => /^b:\d+:sprinkle/.test(x)) && r.sent.some(x => /^wave/.test(x)) && r.sent.some(x => /^watch/.test(x)) && r.coinsSame && r.spotStill, r);
 await S(`d.openPanel({k:'pause'}); return 1`); await p.waitForTimeout(300);
 r = await p.evaluate(() => document.body.innerText); ok('the pause menu while watching: Stop watching + admin buttons for that player', /Watching Maverick/.test(r) && /Stop watching/.test(r) && /Spawn enemies/.test(r) && !/Send to/.test(r));
 await p.screenshot({path:'dev-tests/art/sugar-watch.png'});
 r = await S(`d.exitWatch(); return {lvl:d.R.n, coins:d.R.coins, same:JSON.stringify(d.R.spots) == window.__own, watching:!!d.WV}`);
 ok('stop watching: your own game is back exactly as it was', !r.watching && r.lvl == 5 && r.coins == 777 && r.same, r);
 // player side: a remote build is free, watch ping turns streaming on
 r = await S(`d.startLevel(3, 'normal'); d.R.coins = 10; const free = d.L.spots.findIndex((s, k) => !d.R.spots[k] && s.opts.includes('sprinkle')); d.applyCmd('b', free + ':sprinkle'); d.applyCmd('u', free + ':'); d.applyCmd('watch'); return {t:d.R.spots[free] && d.R.spots[free].t, lv:d.R.spots[free] && d.R.spots[free].lv, coins:d.R.coins, on:d.WS.until > Date.now()}`);
 ok('the player gets free admin-built towers and upgrades, and starts streaming when watched', r.t == 'sprinkle' && r.lv == 2 && r.coins == 10 && r.on, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
