// 27t: Prestige Tree, Machines: Machine Mastery and Second Favorite really change the per-machine ticket multiplier, and nobody else's.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}, save:{econV:5, achV:2, tickets:0, earned:1e9, founderChk:1, rebirths:5, autoRb:false, diaBonus:2000, played:{stack:120, snake:15, pong:4, td:260}, ptFav:'stack', ptree:{fav1:true, mach_mast:true, mach_fav2:true}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', G = (g, o) => E('WLE.ptGame({...' + P + ', ...' + JSON.stringify(o || {}) + '}, "' + g + '")');
 ok('the nodes: Uncommon 25 from Favorite Machine, Epic 1,000 from Mastery', await E('WLTree.cost("mach_mast") == 25 && WLTree.req("mach_mast") == "fav1" && WLTree.cost("mach_fav2") == 1000 && WLTree.req("mach_fav2") == "mach_mast"'));
 ok('mastery levels at 5 / 15 / 40 / 100 / 250 runs', JSON.stringify(await E('[0, 4, 5, 15, 39, 40, 100, 249, 250, 9999].map(n => WLTreeFx.mastLv({played:{x:n}}, "x"))')) == JSON.stringify([0, 0, 1, 2, 2, 3, 4, 4, 5, 5]));
 ok('mastery: snake (15 runs) x1.2, pong (4 runs) x1, td (260 runs) x1.5', Math.abs(await G('snake') - 1.2) < 1e-9 && await G('pong') == 1 && Math.abs(await G('td') - 1.5) < 1e-9, [await G('snake'), await G('pong'), await G('td')]);
 ok('the first favorite keeps its x5 and adds its own mastery (120 runs = Lv 4)', Math.abs(await G('stack') - 5*1.4) < 1e-9, await G('stack'));
 ok('second favorite: snake gets the same x5 on top of its mastery', Math.abs(await G('snake', {ptFav2:'snake'}) - 5*1.2) < 1e-9);
 ok('choosing the first favorite again as second gives nothing extra', Math.abs(await G('stack', {ptFav2:'stack'}) - 5*1.4) < 1e-9);
 ok('a player without the two nodes gets exactly the old numbers', await G('stack', {ptree:{fav1:true}, ptFav2:'snake'}) == 5 && await G('snake', {ptree:{fav1:true}, ptFav2:'snake'}) == 1 && await G('td', {ptree:{}}) == 1);
 ok('Multipliers page rows name them', JSON.stringify(await E('WLE.ptGameRows({...' + P + ', ptFav2:"snake"}, "snake").map(r => r[0])')) == JSON.stringify(['Prestige Tree · mastery Lv 2', 'Prestige Tree · second favorite']) && (await E('WLE.ptGameRows({...' + P + ', ptree:{}}, "snake").length')) == 0);
 // the real ticket path uses it: the same finished run pays more with mastery
 const pay = tree => E('WLP.totalMult({...' + app + '.P, ptree:' + JSON.stringify(tree) + '}, "td")'), m0 = await pay({}), m1 = await pay({mach_mast:true});
 ok("the arcade's own ticket multiplier for a machine (WLP.totalMult) rises by exactly the mastery (x1.5 on td)", m0 > 0 && Math.abs(m1/m0 - 1.5) < 1e-6, [m0, m1]);
 // the cards
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900); await E('document.querySelector(".wlt-openbtn").click()'); await W(800); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let q = await E('WLTreeArt._dbg().W2S("mach_mast")'); await p.mouse.click(q.x, q.y); await W(300); ok('the Mastery card lists your best machines', await E('(document.querySelector(".wlt-info") || {}).textContent') == 'Your best: Trailhead Defense Lv 5 · Timber Stack Lv 4 · Snake Lv 2', await E('(document.querySelector(".wlt-info") || {}).textContent'));
 q = await E('WLTreeArt._dbg().W2S("mach_fav2")'); await p.mouse.click(q.x, q.y); await W(300);
 ok('the Second Favorite card has a machine picker without the first favorite', await E('(()=>{ const s = document.querySelector(".wlt-pick"); return !!s && s.value == "" && ![...s.options].some(o => o.value == "stack" || o.value == "2048") && [...s.options].some(o => o.value == "snake"); })()'));
 await E('(()=>{ const s = document.querySelector(".wlt-pick"); s.value = "snake"; s.dispatchEvent(new Event("change")); })()'); await W(300); ok('picking saves ptFav2', await E(P + '.ptFav2') == 'snake');
 ok('no node sits on another', await E('(()=>{ const q = Object.values(WLTreeArt._dbg().pos); let c = 0; for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) if (Math.hypot(q[i].x - q[j].x, q[i].y - q[j].y) < 70) c++; return c == 0; })()'));
 await E('WLTreeArt.close()'); await W(1500); await p.reload(); await W(5000); ok('the choice survives a reload', await E(P + '.ptFav2') == 'snake');
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
