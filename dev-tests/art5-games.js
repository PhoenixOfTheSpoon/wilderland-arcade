// ART 5: arcade games with house-style characters open, play a moment and draw without errors (screenshots in dev-tests/art/)
const L = require('./lib.js'); const tag = process.argv[2] || 'after';
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 for (const id of (process.argv[3] || 'flappy,crossing').split(',')) { await p.evaluate(app + '.open(' + JSON.stringify(id) + ')'); await p.waitForTimeout(1500);
   await p.keyboard.press('Space'); await p.waitForTimeout(300); for (let i = 0; i < 3; i++) { await p.keyboard.press(id == 'crossing' ? 'ArrowUp' : 'Space'); await p.waitForTimeout(220); }
   await p.screenshot({path:__dirname + '/art/' + tag + '-game-' + id + '.png'}); const E = errs.filter(e => !e.includes('Failed to load')); ok(id + ' plays and draws without errors', E.length == 0, E.slice(0, 2));
   await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.evaluate(app + '.close && ' + app + '.close()').catch(() => {}); await p.waitForTimeout(400); }
 await b.close(); })();
