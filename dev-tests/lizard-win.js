// 34w: a DEV TOOL, not a pass / fail test. `node -r ./dev-tests/disk-serve.js dev-tests/lizard-win.js 30 31` looks for a way to WIN each level index
// given, with that level's own bag in the bag's order, and prints the shots it found [kind, cannon z, power, wait]. How it searches: see
// dev-tests/lizard-search.js (35b: the search moved there so the kept test dev-tests/lizard9.js uses the same one; boss levels now work too).
const L = require('./lib.js'), {SRC} = require('./lizard-search.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:900,height:600}}}); const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 for (const i of process.argv.slice(2).map(Number)) console.log(JSON.stringify(await E(`(()=>{ ${SRC} return search(${i}); })()`)));
 await b.close(); })();
