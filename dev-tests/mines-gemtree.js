// 30o: Deep Mines Gem Tree of different nodes (bought once), old levels refunded as gems, gems every 1,000 caves,
// numbers up to 1e307, Auto Cash Out while away from the Mines (home screen, other games, and after the arcade was closed).
const L = require('./lib.js');
const G = [20,20,20,0,0,0,0,0,0,0,0,0];
const idle = extra => Object.assign({v:1, ore:1e6, life:1e8, grid:G.slice(), hires:10, up:{}, last:Date.now(), tix:{d:'',n:0}, gems:0, geodes:0, best:20, chests:{}, gtree:{}, gemBank:0, fixLife:1}, extra || {});
(async()=>{ let fails = 0; const ok = (n, c, v) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const clean = 'document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())';
 // ---- old levels refunded, new tree ----
 { const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, idle:idle({gtree:{ore:3, market:2, owl:1, slots:1}, gemBank:7, cave:3500})}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   await E('localStorage.setItem("wl-wn", WL_BUILD)'); await E(clean); await E(app + '.setState({admin:false})'); await E(app + '.open("idle")'); await W(2500); await E(clean);
   // refund = ore 10+14.5+21.025 → ceil 10+15+22 = 47; market 15+24 = 39; owl 60; slots 20; = 166; + 7 kept; + 3 regions × 25 = 75 back pay
   let r = await E('Arcade._mines.get()');
   ok('old Gem Tree levels come back as gems once (166), the old levels stay in the save untouched', r.gtRefunded == 166 && r.gtree.ore == 3, {ref:r.gtRefunded, gtree:r.gtree});
   ok('3,500 caves already dug pay 3 regions of back pay (75 gems)', r.rgem == 3 && r.gemBank == 166 + 7 + 75, {rgem:r.rgem, bank:r.gemBank});
   ok('old levels give no effect any more (market ×1, hire level normal)', r.mk == 1, {mk:r.mk});
   const m0 = r.mult, t0 = r.tap, h0 = r.hireLv;
   ok('a node needs the one below it', !(await E('Arcade._mines.buyNode("vet")')));
   ok('buying Gem-Powered Drills doubles ore and costs 30 gems', (await E('Arcade._mines.buyNode("drills")')) && (r = await E('Arcade._mines.get()')) && Math.abs(r.mult/m0 - 2) < 1e-9 && r.gemBank == 248 - 30, {ratio:r.mult/m0, bank:r.gemBank});
   ok('a node is bought only once', !(await E('Arcade._mines.buyNode("drills")')));
   const t1 = r.tap; await E('Arcade._mines.buyNode("hammer")'); r = await E('Arcade._mines.get()'); ok('Heavy Hammer: tapping ×3', Math.abs(r.tap/t1 - 3) < .01, r.tap/t1);
   await E('Arcade._mines.buyNode("shaft")'); await E('Arcade._mines.buyNode("vet")'); r = await E('Arcade._mines.get()');
   ok('Side Shaft: 8 more slots; Veteran Crew: hire 3 levels higher', r.slots == 20 && r.hireLv == h0 + 3, {slots:r.slots, hire:r.hireLv, h0});
   await E('Arcade._mines.set({gemBank:1e9})'); await E('Arcade._mines.buyNode("market")'); r = await E('Arcade._mines.get()'); ok('Gem Market: ×1.25 tickets', r.mk == 1.25, r.mk);
   // the screen: drawn icons, no emoji
   await E('Arcade._mines.openGemTree()'); await W(400);
   r = await E('(()=>{ const o = document.querySelector(".wlm-gt"); return {nodes:o.querySelectorAll(".wlm-gt-node").length, got:o.querySelectorAll(".wlm-gt-node.got").length, can:o.querySelectorAll(".wlm-gt-node.can").length, imgs:o.querySelectorAll("img").length, emoji:/\\p{Extended_Pictographic}/u.test(o.innerText)}; })()');
   ok('the tree shows 20 nodes in 4 branches, grown ones marked, with drawn icons and no emoji', r.nodes == 20 && r.got == 5 && r.can >= 3 && r.imgs >= 24 && !r.emoji, r);
   await p.screenshot({path:'/tmp/gemtree.png'});
   await E('document.querySelector(".wlm-gt-tmap").click()'); r = await E('Arcade._mines.get()'); ok('Treasure Map is locked until Geode Sense', !r.gt2.tmap);
   await E('document.querySelector(".wlm-gt-magnet").click()'); await E('document.querySelector(".wlm-gt-geode").click()'); await E('document.querySelector(".wlm-gt-tmap").click()'); r = await E('Arcade._mines.get()');
   ok('clicking open nodes buys them in order', r.gt2.magnet && r.gt2.geode && r.gt2.tmap, r.gt2);
   await E('document.querySelector(".wlm-gt-close").click()');
   // region gems while digging
   const g0 = (await E('Arcade._mines.get()')).gemBank; await E('Arcade._mines.set({cave:5200})'); await E('Arcade._mines.payRegions()'); r = await E('Arcade._mines.get()');
   ok('digging past 5,000 caves pays 2 more regions (50 gems, 100 if Gem Magnet doubles them), once', [50, 100].includes(r.gemBank - g0) && r.rgem == 5 && (await E('Arcade._mines.payRegions()')) == 0, {d:r.gemBank - g0, rgem:r.rgem});
   // 1e307
   await E('Arcade._mines.set({ore:5e306})'); await W(1200); r = await E('Arcade._mines.get()'); ok('ore can now grow past 1e300 (up to 1e307)', r.ore > 1e300 && r.ore <= 1e307, r.ore);
   // survives a reload
   await E(app + '.closeAll ? ' + app + '.closeAll() : 0'); await W(800); await E(app + '.persist(true)'); await W(300);
   r = await E(app + '.P.idle'); ok('the tree, refund flag and region count are in the save', r.gt2 && r.gt2.drills && r.gt2v == 1 && r.rgem == 5 && r.rps > 0, {gt2:r.gt2, v:r.gt2v, rgem:r.rgem, rps:r.rps});
   const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); }
 // ---- a fresh save: no refund, no back pay ----
 { const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, idle:idle()}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   await E('localStorage.setItem("wl-wn", WL_BUILD)'); await E(clean); await E(app + '.open("idle")'); await W(2000);
   const r = await E('Arcade._mines.get()'); ok('a save without old levels gets nothing extra', !r.gtRefunded && r.gemBank == 0 && r.rgem == 0, {ref:r.gtRefunded, bank:r.gemBank});
   await b.close(); }
 // ---- Auto Cash Out away from the Mines ----
 { const S0 = idle({ore:0, rps:1e6, last:Date.now() - 3600e3, gt2:{owl:1}, gt2v:1});
   const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, idle:S0, ptree:{auto1:1}, autoCash:{idle:true}}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   await E('localStorage.setItem("wl-wn", WL_BUILD)'); await E(clean); await E(app + '.setState({admin:false})'); await W(500);
   const on = await E('Arcade.autoCashOn("idle")'); ok('Auto Cash Out is on for the Mines in this save', on);
   await E(app + '.setP({idle:{...' + app + '.P.idle, last:Date.now() - 3600e3, ore:0}})');
   const t0 = await E(app + '.P.tickets'); const got = await E('Arcade.minesBg(' + app + ')'); let r = await E('({t:' + app + '.P.tickets, i:' + app + '.P.idle})');
   // an hour at 75% of 1e6 ore/s = 2.7e9 ore → floor(2.7e9^.75/3) tickets before multipliers
   ok('an hour away (arcade closed or in another game): the miners dug at 75% and it was all sold for tickets', got > 0 && r.t > t0 && r.i.ore == 0 && Date.now() - r.i.last < 5000 && r.i.life > 2.6e9, {got, t0, t:r.t, ore:r.i.ore, life:r.i.life});
   ok('right after, nothing more is paid (no double pay)', (await E('Arcade.minesBg(' + app + ')')) == 0);
   await E(app + '.setP({idle:{...' + app + '.P.idle, last:Date.now() - 3600e3}})'); await E(app + '.setState({admin:true})'); ok('admin mode never auto cashes out', (await E('Arcade.minesBg(' + app + ')')) == 0); await E(app + '.setState({admin:false})');
   await E(app + '.setP({autoCash:{idle:false}})'); ok('with the switch off nothing happens', (await E('Arcade.minesBg(' + app + ')')) == 0);
   await E(app + '.setP({autoCash:{idle:true}})'); await E(app + '.open("idle")'); await W(1500); ok('while the Mines are open the in-game Auto Cash Out handles it (the away payer stays out)', (await E('Arcade.minesBg(' + app + ')')) == 0);
   const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); }
 if (fails) console.log(fails + ' FAILED'); })();
