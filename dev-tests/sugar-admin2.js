// 24v: the admin's 'Send to' list in Sugar Siege shows the players who are in Sugar Siege (it read WLCloud.online, which does not exist; the list is WLCloud.ev.online)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 await p.evaluate(() => { window.WLCloud = window.WLCloud || {}; window.WLCloud.ev = Object.assign(window.WLCloud.ev || {}, {me:() => ({uid:'me1'}), online:async () => [{uid:'me1', u:'Phoenix', g:'sugar'}, {uid:'u2', u:'W01ST', g:'sugar'}, {uid:'u3', u:'Hydra', g:'snowball'}]}); delete window.WLCloud.online; });
 await S(`d.startLevel(1, 'normal'); return 1`); await p.evaluate(app + '.setState({admin:true})'); await S(`d.openPanel({k:'pause'}); return 1`); await p.waitForTimeout(500);
 let r = await p.evaluate(() => { const btn = [...document.querySelectorAll('.ss-card button')].map(x => x.textContent); const txt = document.querySelector('.ss-card').innerText; return {w:btn.includes('W01ST'), me:btn.filter(x => x == 'Phoenix').length, hydraBtn:btn.includes('Hydra'), other:/Online but not in Sugar Siege: Hydra \(snowball\)/.test(txt), one:/1 player in Sugar Siege right now/.test(txt), refresh:btn.includes('Refresh list')}; });
 ok('the player in Sugar Siege has a button; I am not listed; a player in another game is named but has no button', r.w && r.me == 0 && !r.hydraBtn && r.other && r.one && r.refresh, r);
 await p.evaluate(() => [...document.querySelectorAll('.ss-card button')].find(x => x.textContent == 'W01ST').click()); await p.waitForTimeout(300);
 r = await p.evaluate(() => { const txt = document.querySelector('.ss-card').innerText; return {to:/Now sending to: W01ST/.test(txt), watch:[...document.querySelectorAll('.ss-card button')].some(x => x.textContent == 'Watch')}; });
 ok('picking them: sends go to that player, and the Watch button appears', r.to && r.watch, r);
 await p.evaluate(() => { window.WLCloud.ev.online = async () => { throw {code:'permission-denied'}; }; [...document.querySelectorAll('.ss-card button')].find(x => x.textContent == 'Refresh list').click(); }); await p.waitForTimeout(500);
 r = await p.evaluate(() => /could not be loaded \(permission-denied\)/.test(document.querySelector('.ss-card').innerText)); ok('if the list cannot load, it says so and why', r, r);
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
