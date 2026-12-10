// 29v: Sugar Siege Sugar Workshop (sugar-workshop.js): six more upgrades in the Keep panel, each to level 5.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), W = window.WLSugar.wk, X = window.WLSugar.X, PL = window.WLSugar.place; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r;
 ok('the workshop file loaded', await S('return !!(W && W.rows && W.mul)'));
 await S(`d.startLevel(1, 'normal'); X.R.coins = 99999;`);
 // a tower and a gate to measure
 r = await S(`const TS = X.TS, kx = Math.floor(X.KEEP().x/TS), ky = Math.floor(X.KEEP().y/TS); const got = []; for (let rad = 5; rad < 14 && got.length < 1; rad++) for (let dy = -rad; dy <= rad && got.length < 1; dy++) for (let dx = -rad; dx <= rad && got.length < 1; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) != rad) continue; if (PL.canPlace(X, kx + dx, ky + dy)) { const i = PL.add(X, kx + dx, ky + dy); if (i >= 0) got.push(i); } }
   d.build(got[0], 'sprinkle'); window.__t = got[0]; const b = X.R.spots[got[0]]; const st = X.bStats(b); return {t:b.t, dmg:st.dmg, rng:st.rng, rate:st.rate, hp:d.bMaxHP(b), cost:Math.round(X.BT.gumball.cost[0]), wand:X.wandStats().rate};`);
 window0 = r; ok('(a Sprinkle Tower to measure)', r.t == 'sprinkle', r);
 await p.keyboard.press('k'); await p.waitForTimeout(500);
 r = await p.evaluate(() => [...document.querySelectorAll('.ss-row')].map(x => x.innerText.split('\n')[0]).filter(t => /^(Sharper Candy|Long Shots|Quick Hands|Sturdy Walls|Bulk Sugar|Sweet Profits)/.test(t)));
 ok('the Keep panel has a Sugar Workshop with six upgrades', r.length == 6, r);
 const buy = (n, times) => p.evaluate(([n, times]) => { let last = null; for (let i = 0; i < times; i++) { const row = [...document.querySelectorAll('.ss-row')].find(x => x.innerText.startsWith(n)); const bt = row && row.querySelector('button'); if (!bt) break; last = bt.innerText; bt.click(); } return last; }, [n, times]);
 const c0 = await S('return X.R.coins'); await buy('Sharper Candy', 1); await p.waitForTimeout(150); r = await S('return X.R.coins'); ok('level 1 costs 120', c0 - r == 120, c0 - r);
 for (const n of ['Sharper Candy', 'Long Shots', 'Quick Hands', 'Sturdy Walls', 'Bulk Sugar', 'Sweet Profits']) { await buy(n, 6); await p.waitForTimeout(100); }
 r = await S('return X.R.wk'); ok('each goes to level 5 and stops', Object.values(r).length == 6 && Object.values(r).every(v => v == 5), r);
 r = await p.evaluate(() => [...document.querySelectorAll('.ss-row')].filter(x => /^Sharper Candy/.test(x.innerText)).map(x => ({t:x.innerText, b:!!x.querySelector('button')}))[0]); ok('at level 5 it says max with no button', /\(max\)/.test(r.t) && !r.b, r);
 const w = window0; r = await S(`const b = X.R.spots[__t], st = X.bStats(b); return {dmg:st.dmg, rng:st.rng, rate:st.rate, hp:d.bMaxHP(b), bhp:b.hp, cost:Math.round(X.BT.gumball.cost[0]*1), wand:X.wandStats().rate};`);
 ok('Sharper Candy 5: towers +40% damage', Math.abs(r.dmg/w.dmg - 1.4) < .01, [w.dmg, r.dmg]);
 ok('Long Shots 5: towers +25% range', Math.abs(r.rng/w.rng - 1.25) < .01, [w.rng, r.rng]);
 ok('Quick Hands 5: towers and the wand +30% faster', Math.abs(r.rate/w.rate - 1.3) < .01 && Math.abs(r.wand/w.wand - 1.3) < .01, [w.rate, r.rate, w.wand, r.wand]);
 ok('Sturdy Walls 5: buildings +75% health, topped up at once', Math.abs(r.hp/w.hp - 1.75) < .02 && r.bhp == r.hp, [w.hp, r.hp, r.bhp]);
 r = await S(`return {mul:W.mul('cheap'), coin:W.mul('coin')}`); ok('Bulk Sugar 5: buildings 20% cheaper; Sweet Profits 5: +30% coins', Math.abs(r.mul - .8) < .001 && Math.abs(r.coin - 1.3) < .001, r);
 r = await S(`d.startWave(); d.enemies.length = 0; d.spawnEnemy('foot', d.L.sp[0]); const e = d.enemies[0]; e.x = X.hero.x + 900; const c0 = X.R.coins; X.killE(e); return X.R.coins - c0;`); ok('a Footsoldier now pays 5 coins instead of 4 (4 x 1.3, rounded)', r == 5, r);
 r = await S(`d.startLevel(2, 'normal'); return X.R.wk ? Object.keys(X.R.wk).length : 0;`); ok('a new level starts with no workshop upgrades (like Hero power)', r == 0, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
var window0;
