// 27m: Prestige Tree stage 1: old saves keep everything, old effects and prices are unchanged, the new readers and buying work, the plan adds up to 1,000,000.
const L = require('./lib.js');
(async()=>{ const old = {all1:true, all2:true, fav1:true, head1:true, auto1:true, over1:true, luck1:true};   // luck1 without combo1: an odd old save must still be kept as it is
 const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:250, diaBonus:3, diaSpent:11, ptree:old, ptFav:'stack'}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P';
 ok('loaded', await E('!!(window.WLTree && WLE.ptHas && WLE.ptVal)'));
 ok('an old save keeps every node, its spent count and its favourite', await E('JSON.stringify(' + P + '.ptree) == ' + JSON.stringify(JSON.stringify(old)) + ' && ' + P + '.diaSpent == 11 && ' + P + '.ptFav == "stack"'));
 ok('the old combined effects are exactly as before', await E('JSON.stringify(WLE.pt(' + P + '))') == JSON.stringify({all:4, games:1, fav:5, learn:1, learnGame:1, comboStep:1, critter:2, buffLen:2, comboCap:0, combo:1, buffPow:1, jack:1, boost:5, expLv:0}), await E('WLE.pt(' + P + ')'));
 ok('stars: 25 from Rebirths + 3 bonus + 20 from Ultra Prestige 2 (29h) - 11 spent = 37 free', await E('WLE.diaFree(' + P + ')') == 37);
 const N = await E('WLTree.nodes().map(n => [n.id, n.cost, n.req, n.b, n.r, n.old])');
 const O = N.filter(n => n[5] == 1);
 ok('22 old nodes, same ids, old prices 1 / 2 / 3 / 5, 58 stars in all', O.length == 22 && O.reduce((s, n) => s + n[1], 0) == 58 && await E('WLE.PT.every(nd => WLTree.cost(nd.id) == WLE.DCOST[nd.t] && WLTree.req(nd.id) == ((WLE.ptReq(nd) || {}).id || null))'), N.length);
 ok('old branches sit on their boughs (head -> roots, tix -> stars)', N.find(n => n[0] == 'head1')[3] == 'roots' && N.find(n => n[0] == 'all1')[3] == 'stars' && N.find(n => n[0] == 'auto1')[3] == 'auto');
 ok('the plan adds up to exactly 1,000,000 Diamond Stars', await E('WLTree.planTotal()') == 1000000, await E('WLTree.planTotal()'));
 ok('ptHas reads old nodes', await E('WLE.ptHas(' + P + ', "auto1") && !WLE.ptHas(' + P + ', "all3")'));
 ok('can: owned / needs its parent / ok', (await E('WLTree.can(' + P + ', "all1").why')) == 'owned' && (await E('WLTree.can(' + P + ', "all4").why')) == 'need' && (await E('WLTree.can(' + P + ', "all3").ok')) === true);
 ok('buy returns a patch that only adds a key and the price', await E('(()=>{ const q = WLTree.buy(' + P + ', "all3"); return q && q.diaSpent == 14 && q.ptree.all3 === true && Object.keys(q.ptree).length == 8 && q.ptree.luck1 === true; })()'));
 ok('buy is refused without enough stars', await E('WLTree.buy({...' + P + ', diaSpent:47}, "all3")') === null);
 // a new node: only counted when well formed; ptVal combines by its rule; old E.pt is not touched by new keys
 await E('WLTreeData.NODES.push({id:"t_a", b:"roots", r:"common", req:"head1", n:"Test A", d:"", fx:{tWarm:2}}, {id:"t_b", b:"roots", r:"rare", req:"t_a", n:"Test B", d:"", fx:{tWarm:3, tFlag:1}}, {id:"t_bad", b:"nope", r:"common", n:"x"}, {id:"all1", b:"roots", r:"common", n:"clash"}, {id:"t_orphan", b:"roots", r:"common", req:"missing", n:"x"}); WLTreeData.VAL.tFlag = "flag"; WLTree._rebuild()');
 ok('badly formed, clashing and orphan nodes are left out', await E('WLTree.nodes().length') == N.length + 2);
 ok('a new node costs its rarity price and needs its parent', await E('WLTree.cost("t_a") == 5 && WLTree.cost("t_b") == 150 && WLTree.can(' + P + ', "t_b").why == "need" && WLTree.can(' + P + ', "t_a").ok'));
 ok('ptVal adds, flags, and ignores nodes not owned', await E('(()=>{ const q = {...' + P + ', ptree:{...' + P + '.ptree, t_a:true}}, q2 = {...q, ptree:{...q.ptree, t_b:true}}; return WLE.ptVal(' + P + ', "tWarm") === 0 && WLE.ptVal(q, "tWarm") === 2 && WLE.ptVal(q2, "tWarm") === 5 && WLE.ptVal(q, "tFlag") === false && WLE.ptVal(q2, "tFlag") === true && JSON.stringify(WLE.pt(q2)) == JSON.stringify(WLE.pt(' + P + ')); })()'));
 ok('budget: Rebirth 1000 = 100 stars, Rebirth ten million = the whole plan', await E('WLTree.budget(1000).stars == 100 && WLTree.budget(1e7).share == 1'));
 // the old panel still buys (nothing about it changed)
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await p.waitForTimeout(900);
 ok('the Prestige tab shows the summary and Open the Tree; the old list is one tap away', await E('!!document.querySelector(".wlt-openbtn") && !document.body.innerText.includes("Diamond Pockets")')); await E('document.querySelector(".wlt-listbtn").click()'); await p.waitForTimeout(500); ok('Show the list instead brings the old list back', await E('document.body.innerText.includes("Diamond Pockets")'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
