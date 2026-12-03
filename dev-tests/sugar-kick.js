// 24e: closing the arcade (maintenance), kicking, or blocking Sugar Siege also closes Sugar Siege for that player (run saved)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const open = async () => { await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(900); await p.evaluate(() => { const d = window.WLSugar._dbg(); d.startLevel(1, 'normal'); d.R.coins = 4321; }); return p.evaluate(() => window.WLSugar.isOpen()); };
 const W = window => 0;
 let o = await open(); await p.evaluate(app + `.setState({admin:false})`);
 await p.evaluate(() => window.dispatchEvent(new CustomEvent('wl-down', {detail:{until:Date.now() + 600000, msg:'test'}}))); await p.waitForTimeout(300);
 let r = await p.evaluate(() => ({open:window.WLSugar.isOpen(), run:window.WLSugar._dbg().SV.run && window.WLSugar._dbg().SV.run.coins}));
 ok('closing the arcade closes Sugar Siege (and the run is kept)', o && !r.open && r.run == 4321, r);
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(500); r = await p.evaluate(() => window.WLSugar.isOpen());
 ok('…and it cannot be reopened while the arcade is closed', !r, r);
 await p.evaluate(() => window.dispatchEvent(new CustomEvent('wl-down', {detail:{until:0}}))); await p.waitForTimeout(200);
 o = await open(); await p.evaluate(app + `.cloudUid = 'u1'; window.WLCloud = window.WLCloud || {}; window.WLCloud.kickedUntil = () => Date.now() + 300000; ` + app + `.checkKick()`); await p.waitForTimeout(200);
 r = await p.evaluate(() => window.WLSugar.isOpen()); ok('kicking closes Sugar Siege', o && !r, {o, r});
 await p.evaluate(`window.WLCloud.kickedUntil = () => 0; ` + app + `.setState({kickUntil:0})`);
 o = await open(); await p.evaluate(() => { localStorage.setItem('wl-blocks', JSON.stringify({g:['sugar'], p:[]})); window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{blocks:{g:['sugar'], p:[]}}})); window.dispatchEvent(new CustomEvent('wl-blocks')); }); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({open:window.WLSugar.isOpen(), blocked:window.Arcade.blocks.game('sugar')})); ok('blocking Sugar Siege closes it', o && r.blocked && !r.open, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
