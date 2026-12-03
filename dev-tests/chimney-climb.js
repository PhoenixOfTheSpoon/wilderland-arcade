// 24n fix: the Chimney Climb (Warm Below) could not be climbed: a jump rose ~100 px but ledges were 110-150 px apart
const L = require('./lib.js');
(async()=>{ const {b, p, errs, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await world();
 const r = await p.evaluate(() => { const UI = window.Arcade.snowBelowUI, G = UI.climb({best:0, boost:false}, () => {}); G.update(0); const Ls = G._led().slice().sort((a, b) => a.y - b.y), H = G._jumpH();
   let maxGap = 0; for (let i = 1; i < Ls.length; i++) maxGap = Math.max(maxGap, Ls[i].y - Ls[i - 1].y);
   // a real jump from the floor, steering to the first ledge's middle
   const L1 = Ls[1], mid = L1.x + L1.w/2; G.key(mid < 150 ? 'L' : 'R', true); let landed = false, peak = 0; G.key('A', true);
   for (let i = 0; i < 240; i++) { G.update(1/60); const px = G._p ? G._p() : null; }
   UI.close(false); return {H, maxGap, first:L1.y, n:Ls.length}; });
 ok('a jump rises higher than the biggest gap (with room to spare), including the first ledge off the floor', r.H > r.maxGap * 1.3 && r.first <= 100, r);
 const bot = await p.evaluate(() => { const UI = window.Arcade.snowBelowUI, G = UI.climb({best:0, boost:false}, () => {}); G.update(0); const Ls = G._led().slice().sort((a, b) => a.y - b.y); let held = 0;
   let tg = null; for (let i = 0; i < 60*240 && !G._fin(); i++) { const P = G._p(); if (P.on || !tg) tg = Ls.find(q => q.y > P.y + 4) || Ls[Ls.length - 1]; const nx = tg, mid = nx.x + nx.w/2, d = mid - P.x, want = Math.abs(d) < 6 ? 0 : d < 0 ? -1 : 1;
     if (want != held) { if (held) G.key(held < 0 ? 'L' : 'R', false); if (want) G.key(want < 0 ? 'L' : 'R', true); held = want; }
     if (P.on && Math.abs(d) < 60) G.key('A', true); G.update(1/60); }
   const out = {fin:G._fin(), y:Math.round(G._p().y)}; UI.close(false); return out; });
 ok('a simple bot can climb all the way to the top', bot.fin > 0, bot);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
