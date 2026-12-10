// 27q: Prestige Tree stage 2: the tree screen opens, draws, pans, zooms, shows a card, buys, keeps keys clear, saves, fits a phone.
const L = require('./lib.js');
const SAVE = {econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:250, diaBonus:3, diaSpent:11, ptree:{all1:true, all2:true, fav1:true, head1:true, auto1:true, over1:true, luck1:true}, ptFav:'stack', played:{stack:3}};
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}, save:SAVE}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', D = 'WLTreeArt._dbg()', noWN = () => E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 await noWN(); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900);
 await E('document.querySelector(".wlt-openbtn").click()'); await W(900); await noWN();
 ok('Open the Tree opens a full-window canvas', await E('(()=>{ const o = document.querySelector(".wlt"), c = o && o.querySelector("canvas"); return !!c && c.clientWidth == innerWidth && c.clientHeight == innerHeight; })()'));
 ok('every node has a place, none on top of another', await E('(()=>{ const q = Object.values(' + D + '.pos); let clash = 0; for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) if (Math.hypot(q[i].x - q[j].x, q[i].y - q[j].y) < 70) clash++; return q.length == WLTree.nodes().length && q.length >= 26 && clash == 0; })()'));
 ok('the roots go down, the other boughs go up', await E('(()=>{ const q = ' + D + '.pos; return q.head1.y > 0 && q.head4.y > q.head1.y && q.all1.y < 0 && q.learn4.y < q.learn1.y; })()'));
 ok('the picture is not blank (sky, soil and bark colours present)', await E('(()=>{ const c = document.querySelector(".wlt canvas"), g = c.getContext("2d"), px = (x, y) => [...g.getImageData(Math.round(x*c.width), Math.round(y*c.height), 1, 1).data].slice(0, 3).join(); return new Set([px(.1, .1), px(.1, .95), px(.5, .5), px(.3, .3)]).size >= 3; })()'));
 ok('the whole planned tree is drawn: 600 or more places, a small whole-tree picture painted once', (await E(D + '.slots')) >= 600 && (await E(D + '.still'))[0] > 1000, await E(D + '.slots'));
 ok('no two places on the tree are closer than 90 units (real nodes and buds)', await E('(()=>{ const S = WLTreeGrow.model(WLTree.nodes()).slots; let mn = 1e9; for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const d = Math.hypot(S[i].fx - S[j].fx, S[i].fy - S[j].fy); if (d < mn) mn = d; } return mn; })()') >= 90);
 ok('it opens at a readable zoom on the trunk, not far out', (await E(D + '.cam')).z >= .45);
 await E(D + '.fit()'); await W(700); ok('Fit shows the whole tree and the tree fills at least 80% of the screen height', await E('(()=>{ const d = WLTreeArt._dbg(), b = d.bounds, z = d.cam.z, H = innerHeight, Wd = innerWidth, top = (b.y0 - d.cam.y)*z + H/2, bot = (b.y1 - d.cam.y)*z + H/2, l = (b.x0 - d.cam.x)*z + Wd/2, r = (b.x1 - d.cam.x)*z + Wd/2; return top >= 0 && bot <= H + 1 && l >= -1 && r <= Wd + 1 && (bot - top)/H >= .8; })()'));
 ok('no emoji in the screen text', await E('!/[\\u{1F000}-\\u{1FAFF}\\u2600-\\u27BF]/u.test(document.querySelector(".wlt").innerText)'));
 // tap a node -> card (the tree is far bigger than the screen now, so `at` brings the node to the middle first)
 const at = async id => { await E(D + '.goTo("' + id + '")'); await W(250); return E(D + '.W2S("' + id + '")'); }; let q = await at('all3'); await p.mouse.click(q.x, q.y); await W(300);
 ok('tapping a medallion shows its card: name, rarity, what it does, cost, what it grows from', await E('(()=>{ const t = (document.querySelector(".wlt-card") || {}).innerText || ""; return t.includes("Ticket Avalanche") && /RARE/i.test(t) && t.includes("×3 ALL ticket payouts") && t.includes("Cost: ◆ 3") && t.includes("grows from Treasure Vault"); })()'), await E('(document.querySelector(".wlt-card")||{}).innerText'));
 await E('document.querySelector(".wlt-buy").click()'); await W(400);
 ok('Buy: the node is owned, 3 stars spent, nothing else changed', await E(P + '.ptree.all3 === true && ' + P + '.diaSpent == 14 && Object.keys(' + P + '.ptree).length == 8 && WLE.diaFree(' + P + ') == 14 + WLU.diaLayers(' + P + ')'));   // 29h: + Ultra Prestige Diamond Stars (250 Rebirths = Ultra 2 = +20)
 ok('the star count on screen follows', await E('document.querySelector(".wlt-stars").textContent.includes("◆ " + (14 + WLU.diaLayers(' + P + ')) + " ")'));
 q = await at('learn4'); await p.mouse.click(q.x, q.y); await W(300); ok('a node whose parent is missing cannot be bought and says why', await E('document.querySelector(".wlt-buy").disabled && document.querySelector(".wlt-why").textContent.includes("first")'));
 // keys
 await p.keyboard.press('Escape'); await W(200); ok('Escape first closes the card', !(await E('!!document.querySelector(".wlt-card")')) && await E(D + '.open'));
 q = await at('head1'); await p.mouse.click(q.x, q.y); await W(200); await p.keyboard.press('ArrowDown'); await W(200); ok('arrow keys move along a bough (Roots: down = outward)', await E(D + '.sel') == 'head2', await E(D + '.sel'));
 await p.keyboard.press('Enter'); await W(400); ok('Enter buys the picked node', await E(P + '.ptree.head2 === true && ' + P + '.diaSpent == 16'));
 const z0 = (await E(D + '.cam')).z; await p.keyboard.press('+'); await W(150); const z1 = (await E(D + '.cam')).z; await p.keyboard.press('-'); await p.keyboard.press('-'); await W(150); const z2 = (await E(D + '.cam')).z; await p.keyboard.press('0'); await W(150);
 const zf = (await E(D + '.cam')).z; await E(D + '.fit()'); await W(150); ok('+ and - zoom, 0 fits', z1 > z0 && z2 < z1 && Math.abs((await E(D + '.cam')).z - zf) < .001, [z0, z1, z2, zf]);
 ok('arrows did not walk the player on the floor behind', await E('(()=>{ const a = ' + app + '; return !a.keys || !Object.keys(a.keys).some(k => /Arrow/.test(k) && a.keys[k]); })()'));
 await p.keyboard.press('m'); await W(300); ok('M still reaches the arcade with the tree open (tree stays open)', await E(D + '.open'));
 await p.keyboard.press('u'); await W(500); ok('U closes the tree and opens the Workshop as usual', !(await E(D + '.open')) && await E(app + '.state.prizesOpen') === true);
 // pan, wheel, double tap
 await E(app + '.setState({prizesOpen:false})'); await W(400); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(700); await E('document.querySelector(".wlt-openbtn").click()'); await W(700); await noWN();
 const c0 = await E(D + '.cam'); await p.mouse.move(300, 400); await p.mouse.down(); await p.mouse.move(420, 470, {steps:5}); await p.mouse.up(); await W(200); const c1 = await E(D + '.cam'); ok('drag pans', c1.x < c0.x && c1.y < c0.y, [c0, c1]);
 await p.mouse.wheel(0, -400); await W(200); ok('wheel zooms', (await E(D + '.cam')).z > c1.z);
 await E('document.querySelector(".wlt-fcan").click(); document.querySelector(".wlt-fb").value = "roots"; document.querySelector(".wlt-fb").dispatchEvent(new Event("change"))'); await W(200); ok('filters switch on without errors', await E('document.querySelector(".wlt-fcan").classList.contains("on")'));
 ok('a player sees no admin buttons', !(await E('!!document.querySelector(".wlt-prev,.wlt-cost")')));
 await E('document.querySelector(".wlt-close").click()'); await W(300);
 // admin: buying works (28o: admin mode only stops earning), preview is local
 await E(app + '.setState({admin:true, prizesOpen:false})'); await W(400); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(700); await E('document.querySelector(".wlt-openbtn").click()'); await W(700); await noWN();
 const sp = await E(P + '.diaSpent'); q = await at('learn1'); await p.mouse.click(q.x, q.y); await W(200); await E('document.querySelector(".wlt-buy").click()'); await W(300); ok('admin mode can buy with stars already earned (28o)', await E(P + '.diaSpent') == sp + (await E('WLTree.cost("learn1")')) && (await E(P + '.ptree.learn1')) === true); const nOwn = await E('Object.keys(' + P + '.ptree).length');
 await E('document.querySelector(".wlt-prev").click()'); await W(400); ok('admin preview shows all owned and saves nothing', await E(D + '.preview') === true && (await E('Object.keys(' + P + '.ptree).length')) == nOwn && await E('document.querySelector(".wlt-stars").textContent.includes("NOT SAVED")'));
 await E('document.querySelector(".wlt-cost").click()'); await W(200); ok('admin cost check table', await E('document.querySelector(".wlt-adm").innerText.includes("1,000,000")')); await E('document.querySelector(".wlt-close").click(); ' + app + '.setState({admin:false})'); await W(300);
 // the Diamond pop-up route + reload
 await E('WLTreeArt.auto = true; ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:false})'); await W(300); await E(app + '.setState({prizesOpen:true})'); await W(900); ok('the pop-up route opens the tree by itself', await E(D + '.open')); await E('WLTreeArt.close()');
 await W(1500); await p.reload(); await W(5000); ok('after a reload the bought nodes are still owned (the admin-mode buy too)', await E(P + '.ptree.all3 === true && ' + P + '.ptree.head2 === true && ' + P + '.ptree.learn1 === true && ' + P + '.diaSpent == 16 + WLTree.cost("learn1")'));
 // phone
 await p.setViewportSize({width:390, height:780}); await W(600); await noWN(); await E(app + '.setState({prizesOpen:false})'); await W(300); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(800); await E('document.querySelector(".wlt-openbtn").click()'); await W(800); await noWN();
 q = await at('fav1'); await p.mouse.click(q.x, q.y); await W(300);
 ok('phone: the tree fits, a tap opens the card inside the screen, with the favourite machine picker', await E('(()=>{ const c = document.querySelector(".wlt-card"); if (!c) return false; const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= 390 && r.bottom <= 780 && !!c.querySelector("select"); })()'));
 ok('phone: every button is at least 44 px tall', await E('[...document.querySelectorAll(".wlt button")].every(x => x.getBoundingClientRect().height >= 44)'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
