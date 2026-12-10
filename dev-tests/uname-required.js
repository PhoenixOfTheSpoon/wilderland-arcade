// 30w (Q177 note): an account without a leaderboard name gets a name pop-up that cannot be cancelled until a name is saved.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:390,height:800}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await W(3000); await E('localStorage.setItem("wl-wn", WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(app + '.cloudUid = "u1"; ' + app + '.setP({username:""}); ' + app + '.setState({admin:false, uOpen:true, uReq:true, uVal:"", uMsg:""})'); await W(400);
 const can = await E('[...document.querySelectorAll("button")].some(x => x.textContent == "Cancel" && x.offsetParent)'); ok('the required name pop-up has no Cancel', !can);
 await p.keyboard.press('Escape'); await W(500); ok('Escape does not get rid of it', await E(app + '.state.uOpen') === true);
 await E(app + '.setP({username:"Zed"}); ' + app + '.setState({uOpen:false, uReq:false})'); await W(400); ok('once a name is saved it closes for good', await E(app + '.state.uOpen') === false);
 await E(app + '.setState({uOpen:true})'); await W(300); ok('opened normally later, Cancel is there again', await E('[...document.querySelectorAll("button")].some(x => x.textContent == "Cancel" && x.offsetParent)'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
