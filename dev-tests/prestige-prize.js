// 27v: Prestige Tree, Prizes: Fresh Eyes and Kind Machine change capsule rolls; capsules still never give Cosmic or Wilderland; without the nodes the roll is the old one.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1e12, earned:1e12, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 // a seeded Math.random so both runs see the same numbers
 const run = (tree, extra, n, cap) => E('(()=>{ const r0 = Math.random; let s = 12345; Math.random = () => (s = (s*16807) % 2147483647) / 2147483647; try { const base = {...' + P + ', ptree:' + JSON.stringify(tree) + ', ...' + extra + '}; const out = []; let prizes = {...(base.prizes || {})}; for (let i = 0; i < ' + n + '; i++) { const it = WLP.rollCap(WLP.CAPS[' + cap + '], {...base, prizes, capsules:(base.capsules || 0) + i}); out.push([it.id, it.r, !!prizes[it.id]]); prizes[it.id] = (prizes[it.id] || 0) + 1; } return out; } finally { Math.random = r0; } })()');
 ok('the nodes: Common 5 from the trunk, Uncommon 25', await E('WLTree.cost("prize_fresh") == 5 && WLTree.req("prize_fresh") === null && WLTree.cost("prize_pity") == 25 && WLTree.req("prize_pity") == "prize_fresh" && WLTree.node("prize_pity").b == "prize"'));
 const a = await run({}, '{}', 400, 0), a2 = await run({}, '{}', 400, 0); ok('the seeded old roll repeats itself (the test is sound)', JSON.stringify(a) == JSON.stringify(a2));
 const dupA = a.filter(x => x[2]).length, f = await run({prize_fresh:true}, '{}', 400, 0), dupF = f.filter(x => x[2]).length;
 ok('Fresh Eyes: fewer duplicates over 400 Basic capsules', dupF < dupA, [dupA, dupF]);
 const k = await run({prize_fresh:true, prize_pity:true}, '{}', 400, 0), every25 = k.filter((x, i) => (i + 1) % 25 == 0);
 ok('Kind Machine: capsules 25, 50, ... 400 are all Epic or better', every25.length == 16 && every25.every(x => x[1] >= 3), every25.map(x => x[1]));
 ok('without it, some of those sixteen were below Epic (so the node did something)', a.filter((x, i) => (i + 1) % 25 == 0).some(x => x[1] < 3));
 ok('the count carries on from capsules already opened (24 opened -> the very next is Epic or better)', (await run({prize_pity:true}, '{capsules:24}', 1, 0))[0][1] >= 3);
 const all = [].concat(a, f, k, await run({prize_fresh:true, prize_pity:true}, '{}', 300, 1), await run({prize_fresh:true, prize_pity:true}, '{}', 300, 2));
 ok('never Cosmic or Wilderland from a capsule (1,800 rolls, three capsule kinds)', all.every(x => x[1] <= 5), Math.max(...all.map(x => x[1])));
 ok('the card says how far the next sure Epic is', (await E('WLTreeFx.info.prize_pity({capsules:23})')).includes('in 2 capsules') && (await E('WLTreeFx.info.prize_pity({capsules:24})')).includes('your next capsule'));
 // the real Capsules tab goes through it
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.setP({ptree:{prize_fresh:true, prize_pity:true}, capsules:24, tickets:1e12}); ' + app + '._pzTab = "caps"; ' + app + '.setState({prizesOpen:true})'); await W(1000);
 const before = await E('JSON.stringify(' + P + '.prizes)'); await E('(()=>{ const b = [...document.querySelectorAll("button")].find(x => /Basic Capsule|OPEN|Open/.test(x.textContent) && /500|Open/.test(x.textContent)); window._capBtn = b && b.textContent; if (b) b.click(); })()'); await W(800);
 const got = await E('(()=>{ const a = ' + before + ', b = ' + P + '.prizes; const ids = Object.keys(b).filter(k => (b[k] || 0) > (a[k] || 0)); return {ids, caps:' + P + '.capsules, btn:window._capBtn}; })()');
 ok('opening one capsule in the Prize Counter counts it (25 opened)', got.caps >= 25 && got.ids.length >= 1, got);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
