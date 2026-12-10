// 30v (Q160): the menu, calendar, achievements and shop ask for real full screen when they open and leave it when they close (not while a game is open);
// the Auto full screen switch (wl-autofs = 0) still turns it off. requestFullscreen is recorded (headless has no real full screen).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await W(3000); await E('localStorage.setItem("wl-wn", WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E('(()=>{ window.__fs = []; let fe = null; Object.defineProperty(document, "fullscreenElement", {get:() => fe, configurable:true}); document.documentElement.requestFullscreen = () => { __fs.push("in"); fe = document.documentElement; return Promise.resolve(); }; document.exitFullscreen = () => { __fs.push("out"); fe = null; return Promise.resolve(); }; })()');
 for (const f of ['menuOpen', 'calOpen', 'achOpen', 'prizesOpen']) { await E('__fs.length = 0; ' + app + '.setState({' + f + ':true})'); await W(300); await E(app + '.setState({' + f + ':false})'); await W(300);
   const r = await E('__fs.join()'); ok(f + ': full screen when it opens, back when it closes', r == 'in,out', r); }
 await E('__fs.length = 0; ' + app + '.setState({menuOpen:true})'); await W(200); await E(app + '.setState({menuOpen:false, game:"snake"})'); await W(300);
 ok('closing the menu into a game keeps full screen', (await E('__fs.join()')) == 'in'); await E(app + '.closeAll && ' + app + '.closeAll()'); await W(500);
 await E('localStorage.setItem("wl-autofs", "0"); document.exitFullscreen(); __fs.length = 0; ' + app + '.setState({calOpen:true})'); await W(300); ok('with Auto full screen off nothing happens', !(await E('__fs.includes("in")')));
 await E(app + '.setState({calOpen:false})'); const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
