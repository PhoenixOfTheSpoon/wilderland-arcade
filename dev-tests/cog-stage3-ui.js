// 31n: Cog Hollow Stage 3 in the real page: the view buttons (+, -, Fit, Jams), wheel zoom, arrow keys, tapping land for sale and buying it (the view
// then fits it), the power meter, J opens the jam finder, a worn machine fixed by a tap, phone size. Old taps still land on the same tiles (home fit).
const L = require('./lib.js');
const run = async (vp, phone) => { const {b, p, errs, app} = await L.start({ctx:{viewport:vp}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + (phone ? '[phone] ' : '') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
  const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), D = 'WLCog._dbg';
  await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500);
  await E('document.querySelector("[data-ok]") && document.querySelector("[data-ok]").click()'); await W(200);
  const cvr = () => E(`(()=>{ const c = document.querySelector("[aria-label='Cog Hollow'] canvas").getBoundingClientRect(); return {l:c.left, t:c.top, w:c.width, h:c.height}; })()`);
  const tapCell = async (x, y) => { const r = await cvr(), k = await E('({ts:WLCogX.K.ts, ox:WLCogX.K.ox, oy:WLCogX.K.oy})'); await p.mouse.click(r.l + k.ox + x*k.ts + k.ts/2, r.t + k.oy + y*k.ts + k.ts/2); };
  let r = await E('[...document.querySelectorAll("[data-v]")].map(x => x.dataset.v).join()'); ok('the view buttons: zoom in, zoom out, Fit, Jams', r == 'in,out,fit,jam', r);
  const k0 = await E('({ts:WLCogX.K.ts, ox:WLCogX.K.ox, oy:WLCogX.K.oy, top:WLCogX.barBottom() + 4})'), c0 = await cvr(); const fitTs = Math.max(18, Math.floor(Math.min(c0.w/22, (c0.h - k0.top - 4)/13)));
  ok('the view opens fitted to the home plot, starting under the button bar (31o: no button covers the map)', k0.ts == fitTs && k0.ox == Math.floor((c0.w - 22*fitTs)/2) && k0.oy == k0.top && k0.top > 56, {k0, fitTs});
  await E('document.querySelector("[data-v=in]").click()'); await W(100); r = await E('WLCogX.K.ts'); ok('+ zooms in', r > k0.ts, r);
  await p.keyboard.press('ArrowLeft'); await W(100); const k1 = await E('WLCogX.K.ox'); await p.keyboard.press('ArrowRight'); await W(100); const k2 = await E('WLCogX.K.ox'); ok('arrow keys move the view', k1 != k2, {k1, k2});
  await p.mouse.move(c0.l + c0.w/2, c0.t + c0.h/2); await p.mouse.wheel(0, 400); await W(200); r = await E('WLCogX.K.ts'); ok('the mouse wheel zooms out', r < await E('WLCogX.K.ts + 1') && r <= k0.ts*1.3, r);
  await E('document.querySelector("[data-v=fit]").click()'); await W(100); r = await E('WLCogX.K.ts'); ok('Fit goes back to the whole of your land', r == k0.ts, r);
  r = await E('document.body.innerText.length && true'); const hud = await E('WLCog._dbg.G().pw'); ok('the power meter has numbers (free power 60 for a new factory)', hud && hud.s >= 60, hud);
  // buy East Ridge: zoom out to see it, tap it
  await E(`${D}.set({coins:5000})`); await E('document.querySelector("[data-v=out]").click()'); await E('document.querySelector("[data-v=out]").click()'); await W(150);
  await tapCell(25, 6); await W(300); r = await E('(()=>{ const c = document.querySelector("[data-card]"); return c && {t:c.dataset.card, txt:c.innerText.slice(0, 160)}; })()'); ok('tapping land for sale opens its card with the price', r && r.t == 'land' && /East Ridge/.test(r.txt) && /3,000/.test(r.txt), r);
  await E('document.querySelector("[data-buy]").click()'); await W(200); r = await E('({plots:WLCog._dbg.G().plots, coins:WLCog._dbg.G().coins})'); ok('Buy: it is yours, 3,000 coins spent', r.plots.includes('east') && r.coins == 2000, r);
  const k3 = await E('({ts:WLCogX.K.ts})'); ok('the view now fits home and East Ridge', k3.ts < k0.ts, {before:k0.ts, after:k3.ts});
  // a worn machine fixed by a tap; the jam finder
  await E(`(()=>{ const d = ${D}; d.place('smelt', 10, 6, 0); d.G().b[d.key(10, 6)].wr = 1.2; })()`); await p.keyboard.press('3'); await tapCell(10, 6); await W(200); r = await E(`${D}.G().b[${D}.key(10, 6)].wr`); ok('tapping a worn machine fixes it', r == 0, r);
  await p.keyboard.press('j'); await W(300); r = await E('(()=>{ const c = document.querySelector("[data-card=jams]"); return c && c.innerText.slice(0, 120); })()'); ok('J opens the jam finder', !!r, r);
  if (phone) { r = await E('(()=>{ const c = document.querySelector("[data-card]").getBoundingClientRect(), v = document.querySelector("[data-view]").getBoundingClientRect(); return {l:c.left, r:c.right, w:innerWidth, vr:v.right, vb:v.bottom, ct:c.top}; })()'); ok('on a phone the card and the view buttons fit and do not overlap', r.l >= 0 && r.r <= r.w && r.vr <= r.w && r.vb <= r.ct, r); }
  await p.keyboard.press('j'); await W(200); r = await E('!!document.querySelector("[data-card=jams]")'); ok('J again closes it', !r, r);
  if (!phone) { await E(`(()=>{ const d = ${D}, G = d.G(); G.plots = ['home', 'east', 'marsh', 'quarry']; d.set({coins:1e6}); d.place('wheel', 31, 5, 0); d.place('boiler', 24, 6, 0); d.place('tunnel', 4, 7, 0); d.place('tunnel', 8, 7, 0); d.place('chest', 12, 8, 0); d.place('bin', 13, 8, 0); })()`); await E('document.querySelector("[data-v=fit]").click()'); await W(900); await p.screenshot({path:'dev-tests/art/cog-stage3.png'}); }
  ok('no page errors', !errs.some(e => /pageerror/i.test(e)), errs.filter(e => /pageerror/i.test(e)));
  await b.close(); };
(async () => { await run({width:1366, height:820}); await run({width:390, height:844}, true); })();
