// SUGAR SIEGE the painted cast (sugar-cast.js, 39t): 4 heroes and every barracks troop, look only, old drawings as the fallback.
const fs = require('fs'), L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), SS = window.WLSugar, X = SS.X; ' + s + ' })()');
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const r = await S(`const o = []; const TR = d.wavesOf ? 1 : 0; return {none:Object.keys(SS.cast.K).filter(k => SS.cast.ready(k)).length, files:Object.keys(SS.cast.K)};`);
 ok('no cast picture is fetched on the title screen', r.none == 0, r.none);
 ok('every picture file is in the repo', r.files.every(k => fs.existsSync(__dirname + '/../art/sugar/' + k + '.webp')), r.files.length);
 const src = fs.readFileSync(__dirname + '/../sugar-siege.js', 'utf8'), names = [...src.slice(src.indexOf('const TROOPS'), src.indexOf('const SPECS')).matchAll(/\{n:'([^']+)'/g)].map(m => m[1]);
 ok('all 17 troops have a picture', names.length == 17 && (await S('return ' + JSON.stringify(names) + '.every(n => SS.cast.kindOf({n}))')), names.length);
 await S(`for (let k = 1; k < 6; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(5, 'normal'); d.R.coins = 99999; const sp = d.L.spots; const m = sp.findIndex(s => s.opts.includes('melee')), r = sp.findIndex((s, j) => j != m && s.opts.includes('ranged')); d.build(m, 'melee'); d.build(r, 'ranged'); const k = sp.findIndex((s, j) => j != m && j != r && s.opts.includes('duck')); if (k >= 0) d.build(k, 'duck'); d.upgrade(m); d.startWave(); window._m = m;`);
 await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
 ok('troops draw from the pictures', !!(await S('return SS.cast.last')), await S('return SS.cast.last'));
 for (const h of ['sorc', 'donut', 'knight', 'mau']) { await S(`d.R.hero = '${h}'; d.hero.hp = 2;`); await p.waitForTimeout(900); ok('hero ' + h + ' is painted', (await S('return SS.cast.lastH && SS.cast.lastH.k')) == 'hero-' + h); }
 await S(`const h = d.hero; h.x = 9*32; h.y = d.KY*32; const seen = window._seen = {}; const c0 = SS.cast.hero; SS.cast.hero = (...a) => { const q = c0(...a); if (SS.cast.lastH) seen[SS.cast.lastH.a] = 1; return q; }; const t0 = SS.cast.troop; SS.cast.troop = (...a) => { const q = t0(...a); if (SS.cast.last) seen['t-' + SS.cast.last.a] = 1; return q; }; for (let i = 0; i < 6; i++) { d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1], q = d.troops[i % d.troops.length]; e.hp = e.max = 1e4; e.x = q.x + 14; e.y = q.y; }`);
 await p.keyboard.down('d'); await p.waitForTimeout(1500); await p.keyboard.up('d'); await p.waitForTimeout(2500); await p.screenshot({path:'/tmp/w/cast1.png'});
 const seen = await S('return Object.keys(window._seen)'); ok('walk and attack are played', ['walk', 't-attack'].every(k => seen.includes(k)), seen);
 const f = await S(`const q = d.troops.find(q => !q.dead); q.hp = 0; q.dead = 9; return 1;`); await p.waitForTimeout(250); ok('a fallen troop plays its defeat', (await S('return SS.cast.falls.length')) > 0); await p.waitForTimeout(1600); ok('and then it is gone', (await S('return SS.cast.falls.length')) == 0);
 const ms = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); const q = d.troops.find(q => !q.dead); const t0 = performance.now(); for (let i = 0; i < 2000; i++) SS.cast.troop(g, q, 100, 100, i/60); return (performance.now() - t0)/2000;`); ok('one troop costs under 0.05 ms', ms < .05, +ms.toFixed(4));
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
