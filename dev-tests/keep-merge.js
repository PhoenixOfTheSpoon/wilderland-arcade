// 33a: after sign-in, tree nodes in this device's earlier saves (snapshots) are merged back; normal play is untouched.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const r = await E(`(async()=>{ const A = ${app}, W = ms => new Promise(r => setTimeout(r, ms)); const ids = WLTree.nodes().slice(0, 3).map(n => n.id), cost = ids.map(id => WLTree.cost(id));
   A.cloudUid = 'test-uid'; A.setP({ptree:{[ids[0]]:true}, diaSpent:cost[0], rebirths:50}); await W(100);
   await A.snapSave('test', {...A.P, ptree:{[ids[0]]:true, [ids[1]]:true, [ids[2]]:true}, diaSpent:cost[0] + cost[1] + cost[2], rebirths:40, savedAt:Date.now()}, true); await W(100);
   await A.keepSync('test-uid', true); await W(300); const out = {tree:Object.keys(A.P.ptree).length, spent:A.P.diaSpent, want:cost[0] + cost[1] + cost[2], rb:A.P.rebirths, toast:document.body.innerText.includes('BROUGHT BACK')};
   clearTimeout(A._ksT); A.cloudUid = null; return out; })()`);
 ok('tree nodes found in an earlier save on this device come back, with their Diamond Stars counted as spent', r.tree == 3 && r.spent == r.want && r.rb == 50 && r.toast, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
