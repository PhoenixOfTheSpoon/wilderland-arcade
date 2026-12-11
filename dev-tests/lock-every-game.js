// 32m: Events locks and the Admin shutdown reach Cog Hollow, The Wilds and Monty's Mountains (they used to be left out).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); const cogOpen = () => E('!!document.querySelector("div[aria-label=\\"Cog Hollow\\"]")');
 await E(app + '.setState({admin:false})'); await E(app + '.openCog()'); await W(2500); ok('Cog Hollow opens', await cogOpen());
 await E(`window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{blocks:{g:['cog', 'monty', 'wilds'], p:[]}}}))`); await W(600); ok('locking Cog Hollow closes it for a player who is inside', !(await cogOpen()));
 await E(app + '.openCog()'); await W(800); ok('and it cannot be opened again', !(await cogOpen()));
 await E(app + '.openLearn()'); await W(800); ok("Monty's Mountains (the Learn Arcade) cannot be opened while locked", !(await E('!!(window.WLLearn && WLLearn.isOpen && WLLearn.isOpen())')));
 await E(`window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{blocks:{g:[], p:[]}}}))`); await W(400); await E(app + '.openCog()'); await W(1500); ok('unlocked: Cog Hollow opens again', await cogOpen());
 await E(app + `.onDown({detail:{until:Date.now() + 600000, msg:'t'}})`); await W(500); ok('an Admin shutdown closes Cog Hollow too', !(await cogOpen())); await E(app + '.onDown({detail:{until:0}})');
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
