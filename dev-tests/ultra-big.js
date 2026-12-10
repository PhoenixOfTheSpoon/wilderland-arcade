// 29r: the Ultra Tree (315 nodes) and Mega Tree (200 nodes) fill the whole crown; pan / zoom; the new branches (Long Run, Quick Feet, Ultra Shine, Mega Glow).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, rebirths:30000, rbPopOff:true, autoRb:false}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P', clean = () => E('localStorage.setItem("wl-wn", window.WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E('(()=>{ const o = {}; for (const t of ["ultra", "mega"]) { const T = WLU.TREES[t], L = WLU.layout(t), ids = T.boughs.flatMap(b => b.nodes.map(n => n[0])); let md = 1e9; const Q = ids.map(i => L.pos[i]).filter(Boolean); for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) md = Math.min(md, Math.hypot(Q[i].x - Q[j].x, Q[i].y - Q[j].y)); o[t] = {n:ids.length, placed:Q.length, md:Math.round(md), uniq:new Set(ids).size}; } return o; })()');
 ok('Ultra Tree 315 nodes, Mega Tree 200, all placed, none closer than 92', r.ultra.n == 315 && r.ultra.placed == 315 && r.ultra.uniq == 315 && r.mega.n == 200 && r.mega.placed == 200 && r.ultra.md >= 92 && r.mega.md >= 92, r);
 ok('the first nodes are the old ones, unchanged', await E('WLU.node("u_tix3").n == "Steam Press" && WLU.node("u_tix3").cost == 3 && WLU.node("u_tix3").req == "u_tix2" && WLU.node("m_d1").n == "Heartstone" && WLU.node("u_d5").req == "u_d4"'));
 ok('every node needs its parent, and prices only grow along a branch', await E('Object.values(WLU.TREES).every(T => T.boughs.every(B => B.nodes.every((nd, i) => { const n = WLU.node(nd[0]); return !n.req || WLU.node(n.req).cost <= n.cost; })))'));
 // new effects
 await E(app + '.setP({utree:{u_ud1:true, u_ud2:true, u_st1:true, u_ft1:true}, mtree:{m_ud1:true}})');
 r = await E('({ud:WLU.diaUltra(' + P + '), md:WLU.diaMega(' + P + '), st:WLU.streakDia(' + P + '), ft:WLU.fastDia(' + P + ')})');
 ok('Ultra Shine 2: each Ultra Prestige 35; Mega Glow 1: each Mega Prestige 300; Long Run 1: streak 2; Quick Feet 1: fastest 2', r.ud == 35 && r.md == 300 && r.st == 2 && r.ft == 2, r);
 // screen: drag, wheel, Next to buy
 await clean(); await E(app + '.setState({admin:false}); ' + app + '._pzTab = "prestige"; ' + app + '.setState({prizesOpen:true})'); await W(900); await clean(); await p.locator('.wlu-open-ultra').click(); await W(500); await clean();
 let c0 = await E('WLU._dbg.cam()'); await p.mouse.move(700, 300); await p.mouse.down(); await p.mouse.move(600, 260, {steps:6}); await p.mouse.up(); await W(200); let c1 = await E('WLU._dbg.cam()');
 ok('dragging pans the tree', Math.abs((c1.x - c0.x)*c0.z - 100) < 3 && Math.abs((c1.y - c0.y)*c0.z - 40) < 3 && !(await E('/level/.test(document.querySelector(".wlu-tcard").textContent)')), {c0, c1});
 await p.mouse.move(683, 384); await p.mouse.wheel(0, -300); await W(250); const c2 = await E('WLU._dbg.cam()'); ok('the wheel zooms in', c2.z > c1.z, {z1:c1.z, z2:c2.z});
 await p.locator('.wlu-next').click(); await W(300); r = await E('document.querySelector(".wlu-buy").textContent'); ok('Next to buy jumps to a node you can buy', /^Buy for /.test(r), r);
 await p.locator('.wlu-buy').click(); await W(300); ok('and buying it works', await E(P + '.uSpent') >= 1);
 await p.locator('.wlu-fit').click(); await W(200); ok('Fit shows the whole tree', (await E('WLU._dbg.cam().z')) < c2.z);
 await p.keyboard.press('Escape'); await W(200); ok('Escape closes it', await E('!document.querySelector(".wlu-ov")'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
