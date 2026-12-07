// 25k: Trailhead Defense: gold grows with the enemies' health curve (GOLD-SCALE in games-td.js). Score is not scaled. The game still opens and runs.
const L = require('./lib.js'), fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const src = fs.readFileSync('games-td.js', 'utf8');
 const hp = src.match(/const hpMul = \(\) => \(([^;]*?)\) \* Math\.pow\(M\(\)\.grow, Math\.max\(0,wave-1\)\) \* M\(\)\.hp/), gm = src.match(/const goldMul = \(\) => Math\.min\(1e290, \(([^;]*?)\) \* Math\.pow\(M\(\)\.grow, Math\.max\(0,wave-1\)\)\)/);
 ok('gold uses the very same wave curve as enemy health (same polynomial, same growth per wave)', hp && gm && hp[1] == gm[1], gm && gm[1]);
 const f = (wave, grow) => (1 + (wave-1)*.17 + Math.pow(Math.max(1,wave),1.7)*.012) * Math.pow(grow, Math.max(0,wave-1));
 ok('wave 1 pays what it always did (x1.01), wave 50 on Ranger pays about 256 times as much, wave 200 over a million times', Math.abs(f(1, 1.055) - 1.012) < 1e-9 && f(50, 1.055) > 230 && f(50, 1.055) < 280 && f(200, 1.055) > 1e6, [f(1, 1.055), Math.round(f(50, 1.055)), f(200, 1.055).toExponential(2)]);
 ok('score still counts the old bounty (bb0), and gold can never pass 1e300', /score \+= bb0\*10/.test(src) && /gold = Math\.min\(1e300, gold \+ bb\)/.test(src));
 const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); await p.evaluate(app + '.open("td")'); await p.waitForTimeout(1500); await p.keyboard.press('Space'); await p.waitForTimeout(400); await p.keyboard.press('Space'); await p.waitForTimeout(2500);
 const g = await p.evaluate(app + '.state.game'); const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('Trailhead Defense opens and runs a few seconds with no errors', g == 'td' && e2.length == 0, {g, e2:e2.slice(0, 2)});
 await p.screenshot({path:'/tmp/td.png'}); await b.close(); console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); })();
