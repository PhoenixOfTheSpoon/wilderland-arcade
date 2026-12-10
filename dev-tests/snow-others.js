// 31j: Snow Kingdom together: other players show where they are, you send your spot, a click on a player throws a harmless snowball, hits reach you (3 a minute).
// The cloud is a stub here (the real rules are snowLive / snowHits).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1280,height:800}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms); await W(3500); await E('localStorage.setItem("wl-wn", WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await E(`(()=>{ window.__set = []; window.__hit = []; let lcb = null, hcb = null; window.__push = list => lcb && lcb(list); window.__hitMe = list => hcb && hcb(list);
   window.WLCloud = Object.assign(window.WLCloud || {}, {snowLive:{set:async r => { __set.push(r); }, off:async () => {}, listen:cb => { lcb = cb; return () => { lcb = null; }; }, hit:async (to, u) => { __hit.push([to, u]); }, hits:cb => { hcb = cb; return () => {}; }, clearHit:() => {}, me:() => "me1"}}); })()`);
 await E(app + '.setState({admin:false}); ' + app + '.setP({username:"Jonny"})'); await E(app + '.open("snowball")'); await W(1500); await E('window.Arcade._dbg.snow().openWorld(); window.Arcade.immortal = true'); await W(1500);
 const D = s => E('(()=>{ const wm = window.Arcade._dbg.snow().wm(); const d = wm.dbg(); ' + s + ' })()');
 for (let i = 0; i < 25; i++) { if (!(await D('return !!(d.dlg && d.dlg())'))) break; await D('d.nextLine()'); }
 await W(2600); let r = await E('__set.slice(-1)[0] || null'); ok('my spot is sent (name and where I stand, in the open world)', r && r.u == 'Jonny' && r.a == 'world' && typeof r.x == 'number', r);
 const me = await D('return {x:d.p.x, y:d.p.y}');
 await E('__push([{uid:"zed", u:"Zed", x:' + (me.x + 120) + ', y:' + me.y + ', a:"world", at:Date.now()}])'); await W(600);
 r = await E('[...Arcade.snowOthers._dbg.rows.values()].map(o => o.u)'); ok('another player shows up in the Kingdom', r.join() == 'Zed', r);
 await p.screenshot({path:'/tmp/snow-others.png'});
 r = await E('Arcade.snowOthers.hitAt(' + (me.x + 120) + ', ' + (me.y - 16) + ')'); await W(300); ok('clicking on them throws a snowball at them', r === true && (await E('__hit.length')) == 1 && (await E('__hit[0][0]')) == 'zed');
 ok('only one throw every 1.5 s', (await E('Arcade.snowOthers.hitAt(' + (me.x + 120) + ', ' + (me.y - 16) + ')')) === false);
 await E('__hitMe([{id:"h1", u:"Zed"}, {id:"h2", u:"Zed"}, {id:"h3", u:"Zed"}, {id:"h4", u:"Zed"}])'); await W(200);
 r = await E('Arcade.snowOthers._dbg.splats.filter(s => s.me).length'); ok('hits on me show a splat, at most 3 a minute', r == 3, r);
 await E('document.querySelector(".wl-snow-others").click()'); await W(300); ok('the Other players switch turns it off', (await E('Arcade.snowOthers._dbg.on()')) === false && (await E('Arcade.snowOthers._dbg.rows.size')) == 0);
 await E('document.querySelector(".wl-snow-others").click()');
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
