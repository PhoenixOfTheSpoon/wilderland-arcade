// 31w: Sugar Siege terrain stage 6: the secret level 23.5 "Lollipop Forest". After Last Lollipop (23) level 24 is "Locked." with no reason; a very
// suspicious "Not Sus don't press" button opens 23.5; beating it opens 24. Anyone who beat 23 before this update (or has played 24) keeps 24.
// 23.5 has its own stars, is not in the 24-level total, and LEVELS stays 24.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:820}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), X = window.WLSugar.X; ' + s + ' })()');
 await S(`d.secT0 = Date.UTC(2026, 11, 11); return 1;`);   /* the update time: wins after it are new, before it are old */
 const map = () => S(`d.setScr('map'); const cards = [...document.querySelectorAll('.ss-card button')].filter(x => /^\\d+(\\.5)?\\. /.test(x.textContent)); return {cards:cards.map(x => x.textContent.slice(0, 40)), sus:!!document.querySelector('[data-sus]'), susTxt:(document.querySelector('[data-sus]') || {}).textContent || ''};`);
 const setDone = js => S(`const SV = d.SV; SV.done = {}; SV.secFound = 0; SV.run = null; ${js}; d.save(); return 1;`);
 // new player, before 23
 await setDone(`for (let k = 1; k <= 22; k++) SV.done[k] = {s:1000, d:'normal', at:Date.now()}`); let r = await map();
 ok('before Last Lollipop is beaten there is no Not Sus button and no 23.5', !r.sus && !r.cards.some(t => /^23\.5/.test(t)), r);
 // new player beats 23 after the update
 await setDone(`for (let k = 1; k <= 23; k++) SV.done[k] = {s:1000, d:'normal', at:Date.now()}`); r = await map();
 const c24 = r.cards.find(t => /^24\./.test(t)); ok('after beating 23 now, level 24 just says "Locked." (no reason given)', /Locked\.$/.test(c24) && !/beat level/.test(c24), c24);
 ok('a very suspicious little button appears: "Not Sus don’t press"', r.sus && r.susTxt == 'Not Sus don’t press', r.susTxt);
 r = await S(`const card = [...document.querySelectorAll('.ss-card button')].find(x => /^24\\./.test(x.textContent)); card.click(); return !!document.querySelector('.ss-card') && /Locked/.test(document.querySelector('.ss-card').innerText) && !/Start/.test([...document.querySelectorAll('.ss-card button')].map(x => x.textContent).join());`);
 ok('tapping level 24 does not open it', r, r);
 await S(`document.querySelector('[data-sus]').click(); return 1;`); await p.waitForTimeout(200);
 r = await S(`const c = document.querySelector('.ss-card'); return {head:c.innerText.slice(0, 80), found:d.SV.secFound, start:[...c.querySelectorAll('button')].some(x => /Start/.test(x.textContent))};`);
 ok('pressing it opens 23.5 Lollipop Forest (a secret level) with its Start buttons', /^23\.5\. Lollipop Forest \(a secret level\)/.test(r.head) && r.found == 1 && r.start, r);
 r = await map(); ok('from then on 23.5 has its own card on the Sugar Map, between 23 and 24', r.cards.findIndex(t => /^23\.5\./.test(t)) == r.cards.findIndex(t => /^23\./.test(t)) + 1, r.cards.slice(21, 25));
 // play it
 r = await S(`d.startLevel(25, 'normal'); const L2 = d.L, F = d.field(L2, false), GW = d.GW; return {name:L2.name, forest:window.WLSugar.forest.isForest(L2), trees:[...L2.T].filter(v => v == 4).length, reach:L2.sp.every(s => F[s.y*GW + s.x] < 1e8), boss:d.bossOf(25) && d.bossOf(25).n, waves:d.wavesOf(25), gv:d.R.gv};`);
 ok('23.5 is a deep Lollipop Forest (many trees), every field reaches the keep, and it ends with a boss', r.name == 'Lollipop Forest' && r.forest && r.trees > 150 && r.reach && !!r.boss && r.gv == 3, r);
 await S(`for (let i = 0; i < 100; i++) d.update(.05); return 1;`); await p.waitForTimeout(400); await p.screenshot({path:'dev-tests/art/sugar-secret.png'});
 const t0 = await S(`return d.total();`);
 r = await S(`d.R.keepHP = d.keepMax(); d.R.t = 600; d.winLevel(); const c = document.querySelector('.ss-card'); return {done:!!d.SV.done[25], s:d.SV.done[25].s, total:d.total(), txt:c ? c.innerText : ''};`);
 ok('beating 23.5 gives it its own stars, but the 24-level total (and the leaderboard) does not change', r.done && r.s > 0 && r.total == t0, {s:r.s, total:r.total, t0});
 ok('the win card says the forest parts and offers level 24', /Level 24 is open/.test(r.txt) && /24\. The Broccoli Throne/.test(r.txt), r.txt.slice(0, 200));
 r = await map(); const c24b = r.cards.find(t => /^24\./.test(t)); ok('level 24 is open now', !/Locked/.test(c24b), c24b);
 // grandfathered players
 await setDone(`for (let k = 1; k <= 23; k++) SV.done[k] = {s:1000, d:'normal', at:Date.UTC(2026, 11, 9)}`); r = await map(); ok('a player who beat 23 before this update keeps level 24 open', !/Locked/.test(r.cards.find(t => /^24\./.test(t))), r.cards.find(t => /^24\./.test(t)));
 await setDone(`for (let k = 1; k <= 23; k++) SV.done[k] = {s:1000, d:'normal'}`); r = await map(); ok('(an old save with no win time counts as before the update too)', !/Locked/.test(r.cards.find(t => /^24\./.test(t))));
 await setDone(`for (let k = 1; k <= 24; k++) SV.done[k] = {s:1000, d:'normal', at:Date.now()}`); r = await map(); ok('anyone who has beaten 24 keeps it', !/Locked/.test(r.cards.find(t => /^24\./.test(t))));
 // a new win on 23 now
 await setDone(`for (let k = 1; k <= 22; k++) SV.done[k] = {s:1000, d:'normal', at:Date.now()}`);
 r = await S(`d.startLevel(23, 'normal'); d.R.keepHP = d.keepMax(); d.R.t = 900; d.winLevel(); const c = document.querySelector('.ss-card'); return c ? c.innerText : '';`);
 ok('beating 23 now: the win card says "Level 24 is... locked?" and offers no next level', /Level 24 is\.\.\. locked\?/.test(r) && !/Next level/.test(r), r.slice(0, 200));
 r = await S(`return {levels:d.SCORE_MAX == window.WLSugar.SCORE_MAX, max:d.LV_MAX(24) > 0, n24:[...Array(24).keys()].length};`); ok('LEVELS stays 24 and the best possible score is unchanged', r.levels, r);
 await setDone(`for (let k = 1; k <= 23; k++) SV.done[k] = {s:1000, d:'normal', at:Date.UTC(2026, 11, 9)}`);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); })();
