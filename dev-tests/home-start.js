// 26x: the START HERE row on the home screen opens the big things.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), tile = t => E('(()=>{ const b2 = [...document.querySelectorAll("button")].find(x => x.title && x.title.indexOf("' + t + ' · ") == 0); if (!b2) return false; b2.click(); return true; })()');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await W(300);
 let r = await E('[...document.querySelectorAll("button")].filter(x => /^(All the games|Surprise me|Sugar Siege|The Wilds|Learn Arcade|Prize Counter|Workshop|Achievements|Everything else) · /.test(x.title || "")).length'); ok('nine Start Here tiles', r == 9, r);
 ok('no empty Recently Played row for a new player', !(await E('document.body.innerText.includes("Play a game and it shows up here.")')));
 await tile('Prize Counter'); await W(500); ok('Prize Counter opens', await E(app + '.state.prizesOpen') === true); await E(app + '.setState({prizesOpen:false})'); await W(200);
 await tile('Achievements'); await W(400); ok('Achievements open', await E(app + '.state.achOpen') === true); await E(app + '.setState({achOpen:false})'); await W(200);
 await tile('Everything else'); await W(300); ok('the Menu opens', await E(app + '.state.menuOpen') === true); await E(app + '.setState({menuOpen:false})'); await W(200);
 await tile('The Wilds'); await W(2500); ok('The Wilds opens', await E('!!window.WLWilds && WLWilds._dbg().scr') == 'title'); await E('WLWilds._dbg().leave()'); await W(300);
 await tile('Learn Arcade'); await W(1500); ok('the Learn Arcade opens', await E('!!window.WLLearn && WLLearn.isOpen()')); await E('document.querySelector(".wll-leave").click()'); await W(300);
 await tile('Surprise me'); await W(900); ok('Surprise me opens a game', !!(await E(app + '.state.game')));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
