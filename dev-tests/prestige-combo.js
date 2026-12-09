// 27u: Prestige Tree, Combos: each node changes one combo rule, and without them the payout and the Rebirth are exactly the old ones.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:0, earned:1e9, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P';
 const pay = (tree, combo, g) => E('(()=>{ const r = Math.random; Math.random = () => .99; try { const P0 = {...' + P + ', ptree:' + JSON.stringify(tree) + ', combo:' + combo + '}; const q = WLP.payout(P0, "' + g + '", 1000); return {n:q.patch.combo.n, g:q.patch.combo.g, tix:q.tix, lines:q.lines}; } finally { Math.random = r; } })()');
 const NOW = '{g:"snake", n:6, t:Date.now() - 60000}', OLD8 = '{g:"snake", n:6, t:Date.now() - 8*60000}', OLD20 = '{g:"snake", n:6, t:Date.now() - 20*60000}', ALL = {combo_keep:true, combo_long:true, combo_same:true};
 ok('the three nodes: Common 5 from the trunk, Uncommon 25, Rare 150', await E('JSON.stringify(["combo_keep","combo_long","combo_same"].map(i => [WLTree.cost(i), WLTree.req(i), WLTree.node(i).b]))') == JSON.stringify([[5,null,'combo'],[25,'combo_keep','combo'],[150,'combo_long','combo']]));
 const a = await pay({}, NOW, 'snake'), b2 = await pay({}, NOW, 'stack'); ok('old rules: same machine drops to 1, another machine grows to 7', a.n == 1 && b2.n == 7, [a.n, b2.n]);
 const c = await pay(ALL, NOW, 'snake'); ok('Encore: the same machine holds at 6 and is saved under the real machine', c.n == 6 && c.g == 'snake', c);
 ok('Encore pays the combo it holds (more than the dropped one, and names COMBO x6)', c.tix > a.tix && c.lines.some(l => /COMBO ×6/.test(l)), [a.tix, c.tix, c.lines]);
 const d = await pay(ALL, NOW, 'stack'); ok('Encore never makes a different machine grow more than before', d.n == 7 && d.tix == b2.tix);
 ok('Encore alone does not grow the combo: three runs on one machine stay at 6', (await pay(ALL, '{g:"snake", n:6, t:Date.now()}', 'snake')).n == 6);
 ok('old rules: after 8 minutes the combo is cold (back to 1 then +1)', (await pay({}, OLD8, 'stack')).n == 2);
 ok('Long Fuse: after 8 minutes it is still warm (6 -> 7)', (await pay({combo_keep:true, combo_long:true}, OLD8, 'stack')).n == 7 && (await E('WLE.comboWarmMs({...' + P + ', ptree:{combo_long:true}})')) == 15*60000 && (await E('WLE.comboWarmMs({...' + P + ', ptree:{}})')) == 5*60000);
 ok('Long Fuse: after 20 minutes it is cold again', (await pay(ALL, OLD20, 'stack')).n == 2);
 const RB = tree => E('(()=>{ const P0 = {...' + P + ', tickets:1e60, rebirths:2, stars:5, ptree:' + JSON.stringify(tree) + ', combo:{g:"snake", n:6, t:123}}; return WLP.doRebirth(P0).patch.combo; })()');
 ok('old rules: a Rebirth clears the combo', JSON.stringify(await RB({})) == '{}');
 ok('Warm Embers: a Rebirth keeps it exactly', JSON.stringify(await RB({combo_keep:true})) == JSON.stringify({g:'snake', n:6, t:123}));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
