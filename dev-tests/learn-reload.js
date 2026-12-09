// 28e: a reload must not let a child out of the Learn Arcade, also when the profile key is not the one the mark was saved under (a signed-in player right after a reload).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), type = async code => { for (const d of code) await E('WLLearn._press("' + d + '")'); await E('WLLearn._press("ok")'); await W(500); };
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLearn()'); await W(1500); ok('inside the Learn Arcade', await E('WLLearn.isOpen()'));
 await E('WLLearn._dbg().askSet()'); await W(300); await type('4826'); await type('4826'); await W(600);
 ok('a parent code is set and the inside-mark is saved', await E(app + '.lockInfo().hash.length > 10') && await E('Object.keys(localStorage).filter(k => k.indexOf("wl-learn-in") == 0).length') == 1);
 await p.reload(); await W(3500); ok('after a reload: still inside', await E('!!(window.WLLearn && WLLearn.isOpen())'));
 // the signed-in case: the mark sits under another profile key than the one the page has right after a reload
 await E('(()=>{ const k = Object.keys(localStorage).find(k => k.indexOf("wl-learn-in") == 0); localStorage.removeItem(k); localStorage.setItem("wl-learn-in:wl-arcade-v1:cloud:someone", "1"); })()');
 await p.reload(); await W(3500); ok('after a reload with the mark under a signed-in key: still inside (this was the escape)', await E('!!(window.WLLearn && WLLearn.isOpen())'));
 ok('the arcade underneath cannot be used: no game opened, Learn Arcade covers the page', await E('(()=>{ const r = document.querySelector("#wl-learn").getBoundingClientRect(); return r.width >= innerWidth && r.height >= innerHeight && !' + app + '.state.game; })()'));
 await E('WLLearn._dbg().askLeave()'); await W(300); await type('1111'); ok('a wrong code does not let you out', await E('WLLearn.isOpen()'));
 await E('WLLearn._dbg().askLeave()'); await W(300); await type('4826'); await W(400); ok('the right code lets you out and clears every mark', !(await E('WLLearn.isOpen()')) && await E('Object.keys(localStorage).filter(k => k.indexOf("wl-learn-in") == 0).length') == 0);
 await p.reload(); await W(3500); ok('after leaving properly, a reload stays in the arcade', !(await E('!!(window.WLLearn && WLLearn.isOpen && WLLearn.isOpen())')));
 // changing the code needs the old one
 ok('a new code cannot be saved without unlocking with the old one', await E('(async()=>{ const a = ' + app + '; a.setState({pinNew:"7391", pinNew2:"7391"}); await new Promise(r => setTimeout(r, 200)); const h0 = a.lockInfo().hash; await a.setParentCode(); return a.lockInfo().hash == h0 && /Unlock with the current code first/.test(a.state.pinMsg); })()'));
 ok('removing the code needs the old one too', await E('(()=>{ const a = ' + app + ', h0 = a.lockInfo().hash; a.removeCode(); return a.lockInfo().hash == h0; })()'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
