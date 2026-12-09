// 27z: Prestige Tree, Luck and Critters: a missed critter comes back once; a caught one sends one more; neither chains; nothing happens without the nodes.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', N = () => E('document.querySelectorAll(".wle-critter").length'), clear = () => E('document.querySelectorAll(".wle-critter").forEach(c => { c._ptBonus = true; c.remove(); })');
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove()); WLTreeFx.CRIT.wait = 900; WLTreeFx.CRIT.pair = 300');
 ok('the nodes: Common 5 from Quick Combo, Rare 150 from Come Back', await E('WLTree.cost("luck_back") == 5 && WLTree.req("luck_back") == "combo1" && WLTree.cost("luck_pair") == 150 && WLTree.req("luck_pair") == "luck_back" && WLTree.node("luck_pair").b == "luck"'));
 const miss = async () => { await E('WLE.spawnCritter()'); await W(200); const had = await N(); await E('document.querySelector(".wle-critter").remove()'); return had; };   // remove() without a click = it ran off
 const katch = async () => { await E('WLE.spawnCritter()'); await W(200); await E('document.querySelector(".wle-critter").click()'); };
 // no nodes: nothing extra
 await E(app + '.setP({ptree:{combo1:true}})'); ok('a critter can be sent in the test', (await miss()) == 1); await W(1500); ok('without Come Back a missed critter does not return', (await N()) == 0);
 const c0 = await E(P + '.critters || 0'); await katch(); await W(900); ok('without Two by Two a catch sends no second one (and the catch counted)', (await N()) == 0 && await E(P + '.critters') == c0 + 1);
 // Come Back
 await E(app + '.setP({ptree:{combo1:true, luck_back:true}})'); await miss(); await W(400); ok('Come Back: not yet (it waits)', (await N()) == 0); await W(900); ok('Come Back: the critter returns once', (await N()) == 1);
 await E('document.querySelector(".wle-critter").remove()'); await W(1600); ok('the returned one, missed again, does not return a second time', (await N()) == 0);
 await katch(); await W(900); ok('Come Back alone: a catch sends nothing', (await N()) == 0);
 // Two by Two
 await E(app + '.setP({ptree:{combo1:true, luck_back:true, luck_pair:true}})'); const c1 = await E(P + '.critters'); await katch(); await W(700); ok('Two by Two: a second critter runs by after a catch', (await N()) == 1);
 await E('document.querySelector(".wle-critter").click()'); await W(900); ok('catching the second brings no third, and both catches counted', (await N()) == 0 && await E(P + '.critters') == c1 + 2, await E(P + '.critters') - c1);
 await katch(); await W(700); await E('document.querySelector(".wle-critter").remove()'); await W(1600); ok('a missed second one does not come back either', (await N()) == 0);
 await clear(); const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
