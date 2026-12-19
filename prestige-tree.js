// PRESTIGE-TREE (27m, stage 1): logic for the Giant Prestige Tree. Loaded after economy.js. No screen yet (stage 2 = prestige-tree-art.js).
// The 22 old nodes are untouched: same ids, prices (E.DCOST), effects (E.pt) and "needs the one above it" rule. P.ptree stays {id: true};
// new nodes only add keys; P.diaSpent stays the one count of stars spent. Nothing is ever refunded or removed here.
//   WLTree.nodes()             every node: {id, b, r, cost, req, n, d, old, fx}
//   WLTree.node(id) / cost(id) / req(id)
//   WLTree.can(P, id)          {ok, why}   why: 'owned' | 'need' | 'stars' | 'unknown'
//   WLTree.buy(P, id)          the profile patch {ptree, diaSpent}, or null (the caller checks admin mode and saves)
//   WLTree.total() / spent(P) / owned(P) / budget(rebirths)
//   WLE.ptHas(P, id)           does the player own this node?            (new effects read these two;
//   WLE.ptVal(P, key)          a new effect key combined over owned nodes  E.pt keeps serving the old keys)
(function () { const E = window.WLE, D = window.WLTreeData; if (!E || !D || !E.PT) return;
  const RAR = {}; D.RAR.forEach(r => { RAR[r.id] = r; }); const B_OLD = {}; D.BOUGHS.forEach(b => { if (b.old) B_OLD[b.old] = b.k; });
  let list = null, byId = null;
  const build = () => { list = []; byId = {};
    E.PT.forEach(nd => { const rq = E.ptReq(nd); list.push({id:nd.id, b:B_OLD[nd.b] || nd.b, r:D.OLD_RAR[nd.t], cost:E.ptCost(nd), req:rq ? rq.id : null, n:nd.n, d:nd.d, old:1, fx:nd.fx}); });
    // a new node is kept only if it is well formed: known rarity and bough, a parent that exists, an id no old node uses
    D.NODES.forEach(nd => { if (!nd || !nd.id || !RAR[nd.r] || !D.BOUGHS.some(b => b.k == nd.b) || list.some(x => x.id == nd.id)) return; list.push({id:nd.id, b:nd.b, r:nd.r, cost:nd.cost > 0 ? nd.cost : RAR[nd.r].cost, req:nd.req || null, n:nd.n, d:nd.d, old:0, fx:nd.fx || {}, pick:nd.pick || null, needs:Array.isArray(nd.needs) ? nd.needs.slice() : null});   /* 28v: needs = several nodes that must all be owned (the Crown) */ });
    list = list.filter(nd => !nd.req || list.some(x => x.id == nd.req)); list = list.filter(nd => !nd.needs || nd.needs.every(q => list.some(x => x.id == q))); list.forEach(nd => { byId[nd.id] = nd; }); };
  const nodes = () => { if (!list) build(); return list; }, node = id => { nodes(); return byId[id] || null; };
  const has = (P, id) => !!((P && P.ptree) || {})[id];
  const can = (P, id) => { const nd = node(id); if (!nd) return {ok:false, why:'unknown'}; if (has(P, id)) return {ok:false, why:'owned'}; if (nd.req && !has(P, nd.req)) return {ok:false, why:'need', need:nd.req}; if (nd.needs) { const miss = nd.needs.find(x => !has(P, x)); if (miss) return {ok:false, why:'need', need:miss, missing:nd.needs.filter(x => !has(P, x)).length}; }
    if (E.diaFree(P) < nd.cost) return {ok:false, why:'stars', short:nd.cost - E.diaFree(P)}; return {ok:true}; };
  const buy = (P, id) => can(P, id).ok ? {ptree:{...(P.ptree || {}), [id]:true}, diaSpent:(P.diaSpent || 0) + node(id).cost} : null;
  const val = (P, key) => { const how = D.VAL[key] || 'add'; let o = how == 'mul' ? 1 : how == 'flag' ? false : 0;
    nodes().forEach(nd => { if (nd.old || !has(P, nd.id) || nd.fx[key] == null) return; const v = nd.fx[key]; o = how == 'mul' ? o*v : how == 'max' ? Math.max(o, v) : how == 'flag' ? true : o + v; }); return o; };
  // the planned full price (old nodes + every planned new node) and what is built so far
  const planTotal = () => E.PT.reduce((s, nd) => s + E.ptCost(nd), 0) + D.RAR.reduce((s, r) => s + (r.beyond ? 0 : r.cost*r.plan), 0), beyondTotal = () => D.RAR.reduce((s, r) => s + (r.beyond ? r.cost*r.plan : 0), 0);   /* 37r: the five rarities above Wilderland are counted apart */
  const total = () => nodes().reduce((s, nd) => s + nd.cost, 0), owned = P => nodes().filter(nd => has(P, nd.id));
  const budget = rb => { const stars = Math.floor(rb/10); return {stars, share:stars/planTotal()}; };
  window.WLTree = {nodes, node, cost:id => (node(id) || {}).cost, req:id => (node(id) || {}).req || null, can, buy, total, planTotal, beyondTotal, owned, spent:P => (P && P.diaSpent) || 0, budget, _rebuild:() => { list = null; }};
  E.ptHas = has; E.ptVal = val;
})();
