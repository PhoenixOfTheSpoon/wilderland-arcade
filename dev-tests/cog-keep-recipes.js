// 36l (Jonah Dec 17): "make it so the recipes tab doesn't go away unless you close it". The Recipe Book stays open when you pick a tool, tap a
// machine or open another card; only its Close button or Escape (when no other card is open) shuts it.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await W(120); } await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 const rb = () => E(`!!document.querySelector('[data-card=recipes][data-kept]')`);
 await E(`WLCogX.openRecipes()`); await W(200); ok('the Recipe Book opens (on the left, kept)', await rb() && await E(`document.querySelector('[data-card=recipes]').style.left == '12px'`));
 await E(`WLCogX.K.pickTool('belt')`); await W(300); await E(`WLCogX.K.pickTool('gath')`); await W(300); ok('picking tools does not close it', await rb());
 const r = await E(`(()=>{ const X = WLCogX, K = X.K, G = K.G; const b = Object.values(G.b)[0] || {t:'dock', x:2, y:2}; X.card(b); return !!document.querySelector('[data-card]:not([data-kept])'); })()`); await W(200);
 ok('tapping a machine opens its card and the Recipe Book stays', await rb(), {machineCard:r});
 await E(`WLCogX.panel('Test', 'tst', c => c.append('x'))`); await W(200); ok('opening another panel keeps it too', await rb() && await E(`!!document.querySelector('[data-card=tst]')`));
 await p.keyboard.press('Escape'); await W(200); ok('Escape first closes the other card', await rb() && !(await E(`!!document.querySelector('[data-card=tst]')`)));
 await p.keyboard.press('Escape'); await W(200); ok('a second Escape closes the Recipe Book (and not the game)', !(await rb()) && await E(`!!document.querySelector('canvas')`));
 await E(`WLCogX.openRecipes()`); await W(200); await E(`document.querySelector('[data-kept-close]').click()`); await W(200); ok('its own Close button closes it', !(await rb()));
 await E(`WLCogX.openRecipes(); WLCogX.openRecipes()`); await W(200); ok('opening it twice leaves one', await E(`document.querySelectorAll('[data-card=recipes]').length == 1`));
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();
