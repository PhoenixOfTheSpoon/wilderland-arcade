// After every publish: load the LIVE site (GitHub Pages) as a fresh guest at phone size and 1366×768. The arcade opens, the Snow Kingdom opens, no console errors.
// usage: node dev-tests/live-check.js 2026-12-17x   (waits up to ~4 min for Pages to serve that build)
const { chromium } = require('playwright'); const want = process.argv[2] || '', URL = process.env.WL_URL || 'https://arcade.wilderland.academy/';
const app = `(()=>{ const el = document.querySelector('header'); const k = Object.keys(el).find(k=>k.startsWith('__reactFiber')); let f = el[k]; while (f && !(f.stateNode && f.stateNode.logic && f.stateNode.logic.logAct)) f = f.return; return f.stateNode.logic; })()`;
(async()=>{ const b = await chromium.launch(); let allOk = true; const ok = (n, c, v) => { if (!c) allOk = false; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 for (const [nm, vp] of [['1366x768', {width:1366, height:768}], ['phone', {width:740, height:360}]]) { let done = false;
  for (let tries = 0; tries < 9 && !done; tries++) { const ctx = await b.newContext({viewport:vp, ignoreHTTPSErrors:true}); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() == 'error' && !/Failed to load resource|firestore|googleapis|ERR_/i.test(m.text())) errs.push('console: ' + m.text()); });
   await p.addInitScript(() => { localStorage.setItem('wl-road-welcomed', '1'); });
   try { await p.goto(URL + '?t=' + Date.now(), {timeout:45000}); await p.waitForTimeout(6000); const html = await p.content(); const build = (html.match(/2026-\d\d-\d\d[a-z]+/) || [''])[0], live = await p.evaluate(() => { try { return (window.Arcade && (window.Arcade.BUILD || '')) || ''; } catch (e) { return ''; } });
    const have = live || build; if (want && !(html.includes(want) || live == want)) { console.log('… ' + nm + ': live build is ' + have + ', waiting for ' + want); await ctx.close(); await new Promise(r => setTimeout(r, 25000)); continue; }
    const hub = await p.evaluate(app + ' ? 1 : 0').catch(() => 0); await p.evaluate(app + '.open("snowball")'); await p.waitForTimeout(1500); await p.evaluate(() => { window.Arcade._dbg.snow().openWorld(); }); await p.waitForTimeout(2500);
    const w = await p.evaluate(() => { const wm = window.Arcade._dbg.snow().wm(); const d = wm.dbg(); for (let i = 0; i < 10; i++) d.update(.05); return {x:Math.round(d.p.x), hp:d.p.hp}; });
    ok(nm + ': the arcade opens, the Snow Kingdom opens, no console errors (build ' + have + ')', !!hub && w.hp > 0 && errs.length == 0, errs.slice(0, 3)); done = true; } catch (e) { console.log('… ' + nm + ': ' + String(e.message).slice(0, 140)); await new Promise(r => setTimeout(r, 15000)); } await ctx.close(); }
  if (!done) ok(nm + ': live check could not finish', false); }
 console.log(allOk ? 'LIVE OK' : 'LIVE BROKEN'); await b.close(); })();
