// 24x: Act VIII THE HOUR: the arrow always leads to a star (the nearest one still to do when the next is not known), and the Frontier main story shows on the HUD even when the old story is unfinished
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const src = require('fs').readFileSync(__dirname + '/../snow-um-kit.js', 'utf8'), w = require('fs').readFileSync(__dirname + '/../snow-world.js', 'utf8');
 ok('kit: with the next star unknown, target() returns the nearest marker still to do (it used to return nothing)', /let best = null, bd = 1e9; for \(let j = 0; j < NP; j\+\+\) \{ if \(RN\.loop\.order\.indexOf\(j\) < R\.i\) continue;/.test(src) && !/R\.i < \(S\.lk \| 0\) \? T\(post\(RN\.loop\.order\[R\.i\]\)\) : null/.test(src), 0);
 ok('kit: a beam of light is drawn over every marker still to do', /createLinearGradient\(0, q\.y - 150, 0, q\.y\)/.test(src), 0);
 ok('world: in the Frontier (or mid-task) the arrow and the HUD line follow THE UNMAPPED before the old story', /\|\| FQP \|\| \(UMF \? UM\.target\(\) : null\) \|\| G0 \|\|/.test(w) && /\(UMF \|\| !G0\) && UM && UM\.hud\(\)/.test(w), 0);
 await world(); await p.waitForTimeout(600); const bad = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('the Kingdom opens and draws with no errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
