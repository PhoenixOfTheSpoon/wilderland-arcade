// 24n: rebirths to 1000 (cost keeps growing past 250), Rebirth 1000 = MASSIVE milestone: access to every story mode / open world, no story step changed
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); };
 let r = await p.evaluate(() => { const W = window.WLP, n = rb => W.rebirthNeed({rebirths:rb}); return {r0:n(0), r97:n(97), r98:n(98), r250:n(250), r251:n(251), r500:n(500), r1000:n(1000), r5000:n(5000), fin:[0, 97, 250, 1000, 99999].every(x => isFinite(n(x)))}; });
 ok('cost: unchanged to 97, 1e300 from 98 to 250, then grows to ~9.4e306 at 1000, capped at 1e307, never Infinity', r.r0 == 1e7 && Math.abs(r.r97 / 1e298 - 1) < 1e-9 && r.r98 == 1e300 && r.r250 == 1e300 && r.r251 > 1e300 && r.r500 > r.r251 && r.r1000 > 9e306 && r.r1000 < 1e307 && r.r5000 == 1e307 && r.fin, r);
 r = await p.evaluate(() => { const R = window.WLR; return {miles10:R.miles(10).slice(-3), has:R.miles(10).includes(1000), size:R.size(1000), size900:R.size(900), lines:R.lines(1000).map(x => x.t), icon:R.icon(1000)}; });
 ok('1000 is always on the Rebirth Road, size massive (900 stays huge)', r.has && r.size == 'massive' && r.size900 == 'huge', r);
 const bad = /underground|dealer|radiant|warm below|stillness|seventh|keeper|throne|phrase/i;
 ok('the 1000 reward says what opens, in player words, with no hidden names and no new emoji', r.lines.some(t => /every story mode and every open world/i.test(t)) && !r.lines.some(t => bad.test(t)) && !/[\u{1F300}-\u{1FAFF}]/u.test(r.icon), r);
 r = await p.evaluate(() => { const R = window.WLR, P = {rebirths:999}; const a = R.access(P); return {a999:a, a1000:R.access({rebirths:1000}), big:R.mult({rebirths:1000}) > R.mult({rebirths:999})}; });
 ok('access only from Rebirth 1000', !r.a999 && r.a1000 && r.big, r);
 // old save past 1000: catch-up once, MASSIVE celebration, nothing reset
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({rebirths:1203, stars:5000, road:{v:1, got:Object.fromEntries(window.WLR.miles(1203).filter(n => n < 1000).map(n => [n, 1]))}})`);
 await p.evaluate(() => window.WLR.claimAll()); await p.waitForTimeout(1500);
 r = await p.evaluate(`({txt:(document.querySelector(".wlr-massive")||{}).innerText||"", got:!!((${app}.P.road||{}).got||{})[1000], rb:${app}.P.rebirths, stars:${app}.P.stars, all:window.Arcade.allAccess()})`);
 ok('an old save past 1000 gets the reward once, with the MASSIVE celebration; nothing reset', /MASSIVE MILESTONE/.test(r.txt) && /A thousand Rebirths/.test(r.txt) && r.got && r.rb == 1203 && r.stars == 5000 && r.all, {got:r.got, rb:r.rb, stars:r.stars, all:r.all});
 await p.screenshot({path:'dev-tests/art/rebirth-1000.png'});
 await p.evaluate(() => { document.querySelectorAll('.wlr-pop').forEach(o => o.remove()); }); await p.evaluate(() => window.WLR.claimAll()); await p.waitForTimeout(600);
 r = await p.evaluate(() => /MASSIVE MILESTONE/.test(document.body.innerText)); ok('…and only once', !r, r);
 // the gates, in the Snow Kingdom (a fresh world: no story done)
 await world(); await p.waitForTimeout(800);
 r = await D(`const W = d.W; const before = JSON.stringify({sp:W.sp, lit:W.lit, um:W.um}); return {before, thr:window.Arcade.snowThroneCut.open(W), saga:SG && SG.unlocked ? SG.REGIONS.map(R => SG.unlocked(R.id)) : null}`);
 ok('the room under the throne and every land on the Expedition Board are open', r.thr === true && r.saga && r.saga.every(Boolean), r);
 await p.evaluate(app + `.setP({rebirths:999})`); await p.waitForTimeout(200);
 r = await D(`const W = d.W; return {thr:window.Arcade.snowThroneCut.open(W), saga:SG && SG.unlocked ? SG.REGIONS.map(R => SG.unlocked(R.id)).filter(Boolean).length : -1}`);
 ok('below 1000 the same gates stay shut for a new player', r.thr === false && r.saga == 0, r);
 r = await p.evaluate(app + `.setP({rebirths:1000}); (() => { const went = []; const FL = [{w:600, h:300, stations:[]}], idx = {ugstair:0, mksq:1, vkdoor:2}, R = {mksq:{n:'Stop A'}, vkdoor:{n:'Stop B'}}; let panel = null;
   window.Arcade.rb1000Lift({FL, idx, R, go:k => went.push(k), api:{openPanel:f => { panel = f(); }, closePanel:() => {}}}); const st = FL[0].stations.find(q => q.rb1000); if (!st) return null; st.fn(); panel.rows[1].fn(); return {n:st.n, stops:panel.rows.map(x => x.n), went}; })()`);
 ok('the old lift (1000 only) lists the layers that exist and takes you down', r && r.n == 'The old lift' && r.stops.join() == 'Stop A,Stop B' && r.went[0] == 'vkdoor', r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
