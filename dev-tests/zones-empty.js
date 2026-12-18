// 37b (Jonah Dec 18): "get rid of all areas that don't have games [when events are on you can make the zones disappear to make it look more clean".
// A zone whose games are all hidden by an event leaves the floor and the zones below move up; it comes back when the games do.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3500); for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await W(120); } await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const zones = () => E(`window.__wlZones ? window.__wlZones() : []`);   // the floor's zone rectangles (the template draws zoneRects from ZLAY)
 const before = await zones(); ok('the floor shows Strategy Summit and Learning Library to begin with', before.some(z => z[0] == 'Strategy Summit') && before.some(z => z[0] == 'Learning Library'), before);
 await E(`(()=>{ window.__h0 = Arcade.ev.hidden; const H = ['rootout', 'cardbattle', 'stack']; Arcade.ev.hidden = id => H.includes(id); ${app}.setState({}); })()`); await W(500);
 const mid = await zones(); const ly0 = (before.find(z => z[0] == 'Learning Library') || [0, 0])[1], ly1 = (mid.find(z => z[0] == 'Learning Library') || [0, 0])[1];
 ok('with every Strategy Summit game hidden, the zone is gone and Learning Library moves up', !mid.some(z => z[0] == 'Strategy Summit') && ly1 > 0 && ly1 < ly0, {mid, ly0, ly1});
 await E(`(()=>{ Arcade.ev.hidden = window.__h0; ${app}.setState({}); })()`); await W(500);
 const after = await zones(); ok('when the games come back, so does the zone, in its old place', after.some(z => z[0] == 'Strategy Summit') && (after.find(z => z[0] == 'Learning Library') || [0, 0])[1] == ly0, after);
 const dv = await E(`[...document.querySelectorAll('span')].filter(s => /played$/.test(s.textContent)).map(s => s.textContent)[0] || ''`);
 ok('Developed Games counts its extra big cabinets too (Sugar Siege, The Wilds, Cog Hollow, Dogmageddon): out of 8', /\/8 played$/.test(dv), dv);
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();
