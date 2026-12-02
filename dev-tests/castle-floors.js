// Castle part 7: a picture of every room of the castle interior at castle levels 1, 6 and 12 (1366x768), written to /tmp/castle-floors/ (not committed),
// plus per-room checks: the room draws without a console error, has a way out, and has at least one thing to use.
// Usage: node dev-tests/castle-floors.js   (pictures: /tmp/castle-floors/lv<level>-<room>.png)
const L = require('./lib.js'), fs = require('fs'), OUT = '/tmp/castle-floors';
(async()=>{ fs.mkdirSync(OUT, {recursive:true}); const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1}; const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:SAVE}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1'); await p.waitForTimeout(1200); await p.evaluate(() => { [...document.querySelectorAll('button')].filter(q => /Wonderful/.test(q.textContent)).forEach(q => q.click()); });
 const H = `const CA = (k, a) => wm.adm.castle(k, a), IN = (k, a, b2) => wm.adm.interior(k, a, b2), step = n => { for (let i = 0; i < n; i++) d.update(.0167); };`;
 let total = 0; const bad = [];
 for (const lv of [1, 6, 12]) { const rooms = await D(`${H} IN('enter', 'keep', ${lv}); step(3); return CA('state').rooms`);
   for (const r of rooms) { const e0 = errs.length; const info = await D(`${H} IN('enter', 'keep', ${lv}); CA('room', '${r}'); step(4); for (let i = 0; i < 3; i++) wm.frame(.05); const T = d.p3.thingsNow().map(q => q.n); return {at:CA('state').at, n:T.length, out:T.some(n => /^Back to the |^Leave$/.test(n)), T:T.slice(0, 12)}`);
     await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); await p.waitForTimeout(120); await p.screenshot({path:OUT + '/lv' + lv + '-' + r + '.png'}); total++;
     if (info.at != r) bad.push(lv + ':' + r + ' opened ' + info.at); if (!info.out) bad.push(lv + ':' + r + ' has no way out'); if (info.n < 2) bad.push(lv + ':' + r + ' has nothing to use'); if (errs.slice(e0).filter(e => !e.includes('Failed to load')).length) bad.push(lv + ':' + r + ' error ' + errs[e0]); }
   ok('castle level ' + lv + ': ' + rooms.length + ' rooms photographed', rooms.length >= 4, rooms.length); }
 ok('every room opens as itself, has a way out and something to use, and draws without an error', bad.length == 0, bad.slice(0, 8));
 ok(total + ' pictures written to ' + OUT, total >= 60, total);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.filter(e => !e.includes('Failed to load')).slice(0, 3)); await b.close(); })();
