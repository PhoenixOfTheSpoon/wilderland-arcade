// 27s: Prestige Tree, Automation: Rebirth Planner makes an AUTO Rebirth wait for the chosen number in a row; "Rebirth now" is never held.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:0, earned:1e9, founderChk:1, rebirths:20, stars:50, diaBonus:400, autoRb:false, ptree:{auto1:true, over1:true, auto_plan:true}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 // rebirth 20 costs 1e67, 21 costs 1e70 ... five in a row need about 1e79
 const H = (o) => E('WLTreeFx.holdRb({...' + P + ', rebirths:20, ...' + JSON.stringify(o) + '})');
 ok('the node: Rare, 150 stars, grows from Overflow, on the Automation bough', await E('(()=>{ const n = WLTree.node("auto_plan"); return n.cost == 150 && n.req == "over1" && n.b == "auto" && n.r == "rare" && !!n.pick; })()'));
 ok('no target chosen: never holds', await H({tickets:1e68}) === false);
 ok('target 5, tickets pay for 1: hold', await H({tickets:1e68, rbTarget:5}) === true);
 ok('target 5, tickets pay for 4: still hold', await H({tickets:1.5e76, rbTarget:5}) === true && await E('WLP.overflowN({...' + P + ', rebirths:20, tickets:1.5e76})') == 4);
 ok('target 5, tickets pay for 5: go', await H({tickets:2e79, rbTarget:5}) === false);
 ok('without the node the target is ignored', await H({tickets:1e68, rbTarget:5, ptree:{auto1:true, over1:true}}) === false);
 ok('without Overflow the target is ignored', await H({tickets:1e68, rbTarget:5, ptree:{auto_plan:true}}) === false);
 ok('a silly target is clamped (1000 counts as 100)', await H({tickets:1e68, rbTarget:1000}) === true && await H({tickets:1e68, rbTarget:-3}) === false);
 // in the shell: auto waits, Rebirth now does not
 await E(app + '.setP({tickets:1e68, rbTarget:5, autoRb:true, rbEvery:0})'); await W(1500); ok('the shell: Auto Rebirth waits (still Rebirth 20)', await E(P + '.rebirths') == 20, await E(P + '.rebirths'));
 ok('while it waits the REBIRTH NOW button shows', await E('[...document.querySelectorAll("button")].some(x => /REBIRTH NOW/.test(x.textContent))'));
 await E(app + '.checkRebirth(true)'); await W(1200); ok('Rebirth now is never held', await E(P + '.rebirths') >= 21, await E(P + '.rebirths'));
 // the picker on the card, saved through a reload
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.setP({autoRb:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900); await E('document.querySelector(".wlt-openbtn").click()'); await W(800); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const q = await (async()=>{ await E('WLTreeArt._dbg().goTo("auto_plan")'); await p.waitForTimeout(250); return E('WLTreeArt._dbg().W2S("auto_plan")'); })(); await p.mouse.click(q.x, q.y); await W(300);
 ok('the card has the target picker, showing 5', await E('(()=>{ const s = document.querySelector(".wlt-pick"); return !!s && s.value == "5" && s.options.length == 6; })()'));
 await E('(()=>{ const s = document.querySelector(".wlt-pick"); s.value = "25"; s.dispatchEvent(new Event("change")); })()'); await W(300); ok('picking 25 saves it', await E(P + '.rbTarget') == 25);
 await E('WLTreeArt.close()'); await W(1500); await p.reload(); await W(5000); ok('the target survives a reload', await E(P + '.rbTarget') == 25);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
