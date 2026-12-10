// 30j: Prestige Tree, Pets and Home: the Treasure Nose chain (prestige-tree-find.js). Your active pet finds free capsules once a day,
// opened through the Prize Counter's own free-capsule path when you open it; the best capsule and the most finds you own count; once a day;
// never in admin mode (it waits, the day is not used up); capsules still never give Cosmic or Wilderland prizes.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 await W(4000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E(`(()=>{ const ids = ['pets_find1', 'pets_find2', 'pets_find3', 'pets_find4', 'pets_find5', 'pets_find6'], n = ids.map(i => WLTree.node(i)); const byR = {}; WLTree.nodes().filter(x => !x.old).forEach(x => byR[x.r] = (byR[x.r] || 0) + 1);
   return {missing:ids.filter((i, k) => !n[k]), r:n.map(x => x && x.r).join(), cost:n.map(x => x && x.cost).join(), req:n.map(x => x && x.req).join(), all:WLTree.nodes().length, plan:WLTree.planTotal(), over:WLTreeData.RAR.filter(x => (byR[x.id] || 0) > x.plan).map(x => x.id), names:new Set(WLTree.nodes().map(x => x.n)).size == WLTree.nodes().length}; })()`);
 ok('6 Treasure Nose nodes from Common (5 stars) up to Epic, growing from Watchful (the first Pets node), with a fork for more finds; 178 nodes; plan 1,000,000; no rarity past its plan; every name different', !r.missing.length && r.r == 'common,uncommon,uncommon,rare,rare,epic' && r.cost == '5,25,25,150,150,1000' && r.req.startsWith('pets_xp1,pets_find1,pets_find1,pets_find2,pets_find3,pets_find4') && r.all >= 178 /* 30k: later stages add more */ && r.plan == 1000000 && !r.over.length && r.names, r);
 r = await E(`(()=>{ const F = WLTreeFind, t = F.today(), base = {pets:{own:{pebble:{xp:0}}, active:'pebble'}}; const w = (pt, more) => F.waiting(Object.assign({}, base, {ptree:pt}, more || {}));
   return {none:w({}), one:w({pets_find1:true}), deluxe:w({pets_find1:true, pets_find2:true}), royal3:w({pets_find1:true, pets_find2:true, pets_find4:true, pets_find6:true, pets_find3:true, pets_find5:true}), done:w({pets_find1:true}, {petFind:{d:t, n:1}}), twoHalf:w({pets_find1:true, pets_find3:true}, {petFind:{d:t, n:1}}), yesterday:w({pets_find1:true}, {petFind:{d:'2000-01-01', n:1}}), noPet:F.waiting({ptree:{pets_find1:true}, pets:{own:{pebble:{xp:0}}, active:null}})}; })()`);
 ok('what waits: nothing without the node; Treasure Nose 1 Basic; Good Nose a Deluxe; all six: 3 Royal; once a day (Two Finds after one: 1 more); a new day starts again; no active pet, no find', r.none == null && r.one.cap == 'basic' && r.one.left == 1 && r.deluxe.cap == 'deluxe' && r.royal3.cap == 'royal' && r.royal3.left == 3 && r.done == null && r.twoHalf.left == 1 && r.yesterday.left == 1 && r.noPet == null, r);
 // the real thing: open the Prize Counter and the pet's capsules open, free, with the usual reveal
 await E(`(()=>{ const a = ${app}; a.P.ptree = {...(a.P.ptree || {}), pets_xp1:true, pets_find1:true, pets_find3:true}; a.P.petFind = null; a.P.prizes = {}; a.P.capsules = 0; a.P.tickets = 1000; })()`);
 await E(app + '.openShopTab("shop")'); await W(3600);
 r = await E(`(()=>{ const a = ${app}; return {caps:a.P.capsules, prizes:Object.values(a.P.prizes || {}).reduce((x, y) => x + y, 0), tickets:a.P.tickets, find:a.P.petFind, today:WLTreeFind.today(), top:Math.max(...Object.keys(a.P.prizes || {}).map(id => (WLP.CAT || []).find(it => it.id == id)).filter(Boolean).map(it => it.r), -1)}; })()`);
 ok('opening the Prize Counter: the pet\'s 2 Basic Capsules open by themselves, free (no tickets spent), the prizes are kept, the day is marked, nothing Cosmic or Wilderland', r.caps == 2 && r.prizes == 2 && r.tickets >= 1000 && r.find && r.find.d == r.today && r.find.n == 2 && r.top <= 5, r);
 await E(app + '.openShopTab("shop")'); await W(2600);
 r = await E(`${app}.P.capsules`); ok('opening it again the same day finds nothing more', r == 2, r);
 // admin mode: the find waits and the day is not used up
 await E(`(()=>{ const a = ${app}; a.P.petFind = null; a.setState({admin:true}); })()`); await E(app + '.openShopTab("shop")'); await W(2600);
 r = await E(`(()=>{ const a = ${app}; return {caps:a.P.capsules, find:a.P.petFind}; })()`);
 ok('in admin mode the pet\'s find waits: nothing opens and the day is not used up', r.caps == 2 && !r.find, r);
 await E(`${app}.setState({admin:false})`); await E(app + '.openShopTab("shop")'); await W(3600);
 r = await E(`${app}.P.capsules`); ok('with admin mode off again, the waiting find opens', r == 4, r);
 await E(`(()=>{ const a = ${app}; a.save && a.save(); })()`); await W(500); await p.reload(); await W(4500);
 r = await E(`(()=>{ const a = ${app}; return {caps:a.P.capsules, find:a.P.petFind && a.P.petFind.n}; })()`); ok('after a reload the capsules and today\'s find are still saved', r.caps == 4 && r.find == 2, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); })();
