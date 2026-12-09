// 28o: Prestige Tree: a real mouse / touch tap on the card's Buy button buys the node, in admin mode too (Jonah: "I clicked and it didn't work" ... "during admin mode and admin mode should only affect earning not already earned materials").
const L = require('./lib.js');
const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:250, diaBonus:500, diaSpent:0, ptree:{combo1:true, luck_back:true}, autoRb:false};
(async()=>{ for (const mode of ['mouse', 'touch', 'admin']) {
 const ctx = mode == 'touch' ? {viewport:{width:900, height:420}, hasTouch:true, isMobile:true} : {viewport:{width:1366, height:768}};
 const {b,p,errs,app} = await L.start({ctx, save:SAVE}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + mode + ': ' + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', D = 'WLTreeArt._dbg()', noWN = () => E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 if (mode == 'admin') { await E(app + '.setState({admin:true})'); await W(300); }
 await noWN(); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900);
 await E('document.querySelector(".wlt-openbtn").click()'); await W(900); await noWN();
 await E(D + '.goTo("luck_fast1")'); await W(300); const q = await E(D + '.W2S("luck_fast1")');
 if (mode == 'touch') await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await W(400);
 ok('the Quick Return card opens with an enabled Buy button', await E('(()=>{ const b = document.querySelector(".wlt-buy"); return !!b && !b.disabled && document.querySelector(".wlt-card b").textContent == "Quick Return"; })()'));
 const r = await E('(()=>{ const r = document.querySelector(".wlt-buy").getBoundingClientRect(); return {x:r.x + r.width/2, y:r.y + r.height/2}; })()');
 const top = await E('(()=>{ const e = document.elementFromPoint(' + r.x + ',' + r.y + '); return e && (e.className || e.tagName); })()');
 ok('the Buy button is the top thing under its own middle', /wlt-buy/.test(top), top);
 if (mode == 'touch') await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y); await W(500);
 ok('a real tap on Buy buys Quick Return and spends 5 stars', await E(P + '.ptree && ' + P + '.ptree.luck_fast1 === true && ' + P + '.diaSpent == 5'), await E('({own:' + P + '.ptree, spent:' + P + '.diaSpent})'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); } })();
