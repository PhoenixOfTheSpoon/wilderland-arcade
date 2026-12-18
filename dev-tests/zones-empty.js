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
 // Jonah Dec 18: "the stuff that's normally on the sides should line the bottom and sides ... the empty space should be gone"
 const side0 = await E(`window.__wlSide()`); ok('all zones showing: the right column is unchanged (x 850, first at 50, hall at 1727)', side0.every(q => q[1] == 850 && !q[4]) && side0[0][2] == 50 && side0[9][2] == 1727, side0);
 await E(`(()=>{ const keep = Arcade.ev.hidden; window.__h1 = keep; const vis = new Set(['snowball']); Arcade.ev.hidden = id => !vis.has(id); ${app}.setState({}); })()`); await W(600);
 const geo = await E(`(()=>{ const z = window.__wlZones(), sd = window.__wlSide(), fb = document.querySelector('.wl-floorbox'), tw = [...document.querySelectorAll('div')].find(d => /TROPHY/.test(d.textContent) && d.style.top && d.style.width == '1060px');
   return {z, sd, fh: fb ? parseFloat(fb.style.height) : 0, ty: tw ? parseFloat(tw.style.top) : 0}; })()`);
 const zEnd = Math.max(...geo.z.map(z => z[1])) + 100, ov = (a, b) => a[1] < b[1] + 230 && b[1] < a[1] + 230 && a[2] < b[2] + b[3] && b[2] < a[2] + a[3];
 const pairs = []; geo.sd.forEach((a, i) => geo.sd.forEach((b, j) => { if (i < j && ov(a, b)) pairs.push([a[0], b[0]]); }));
 ok('few zones: some panels move into the band under the zones', geo.sd.some(q => q[4]) && geo.sd.some(q => q[4] && q[1] < 850), geo.sd);
 ok('no two panels overlap', !pairs.length, pairs);
 ok('no panel in the band sits beside or over a zone (all below the last zone)', geo.sd.filter(q => q[4] && q[1] < 850).every(q => q[2] >= zEnd - 100), {zEnd, sd: geo.sd});
 const bot = Math.max(...geo.sd.map(q => q[2] + q[3]));
 ok('the trophy walk starts right after the lowest panel (no empty floor): gap 20', geo.ty == bot + 20, {ty: geo.ty, bot});
 ok('the floor is shorter than the full layout (2234)', geo.fh > 0 && geo.fh < 2234 && geo.fh == geo.ty + 112 + 172, geo.fh);
 await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({path: 'dev-tests/out-zones-side.png', fullPage: true});
 await E(`(()=>{ Arcade.ev.hidden = window.__h1; ${app}.setState({}); })()`); await W(500);
 const side1 = await E(`window.__wlSide()`); ok('games back: the right column is back in its old places', JSON.stringify(side1) == JSON.stringify(side0), side1);
 const dv = await E(`[...document.querySelectorAll('span')].filter(s => /played$/.test(s.textContent)).map(s => s.textContent)[0] || ''`);
 ok('Developed Games counts its extra big cabinets too (Sugar Siege, The Wilds, Cog Hollow, Dogmageddon): out of 8', /\/8 played$/.test(dv), dv);
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();
