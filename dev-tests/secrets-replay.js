// 26a: Secrets: after the story is finished, solving puzzles again counts as finished games (no tickets) and a finished replay adds 2,500 score
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.open("secrets")'); await p.waitForTimeout(1500);
 const skip = async () => { for (let i = 0; i < 12; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(40); } };
 const ids = await p.evaluate(() => window.Arcade._secrets.SCENES.map(s => s.id));
 for (const id of ids) { await p.evaluate(i => window.Arcade._secrets.solve(i), id); await skip(); }
 await p.waitForTimeout(300); let r = await p.evaluate(app + '.P'); const S1 = await p.evaluate(() => window.Arcade._secrets.get()); const plays1 = r.played.secrets || 0, tix1 = r.tickets, best1 = r.best.secrets || 0;
 ok('first time through: all six solved, the story is done, and the paid puzzles counted as games', S1.done && Object.keys(S1.solved).length == 6 && plays1 >= 6, {plays1, best1});
 await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].find(x => /Play the story again/.test(x.textContent)); if (bt) { bt.click(); bt.click(); } }); await p.waitForTimeout(300); await skip();
 let S2 = await p.evaluate(() => window.Arcade._secrets.get()); ok('"Play the story again" starts the story over and keeps what was paid', !S2.done && Object.keys(S2.solved).length == 0 && S2.paid.finale == 1, {solved:Object.keys(S2.solved).length});
 for (const id of ids) { await p.evaluate(i => window.Arcade._secrets.solve(i), id); await skip(); }
 await p.waitForTimeout(300); r = await p.evaluate(app + '.P'); S2 = await p.evaluate(() => window.Arcade._secrets.get());
 ok('the replay counts 7 more finished games (six puzzles and the ending); the only tickets are achievement rewards (the first replay earns 100 for Arcade Regular), not the 120 to 1,500 a first solve pays', (r.played.secrets || 0) == plays1 + 7 && r.tickets - tix1 <= 100, {plays:r.played.secrets, tix:r.tickets - tix1});
 ok('a finished replay adds 2,500 to the Secrets score and the best score follows', S2.loops == 1 && (r.best.secrets || 0) == best1 + 2500, {loops:S2.loops, best:r.best.secrets});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();
