// 28b: Prestige Tree, Streak Shield: one missed day keeps the login streak; two do not; without the node nothing changes.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P';
 const D = 'const day = n => { const d = new Date(Date.now() - n*864e5); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };';
 const login = (tree, ago, streak) => E('(()=>{ ' + D + ' const r = WLP.login({...' + P + ', ptree:' + JSON.stringify(tree) + ', login:{last:day(' + ago + '), streak:' + streak + ', best:' + streak + '}}); return r && r.login; })()');
 const T = {combo1:true, luck_back:true, luck_shield:true};
 ok('the node: Uncommon 25 from Come Back', await E('WLTree.cost("luck_shield") == 25 && WLTree.req("luck_shield") == "luck_back" && WLTree.node("luck_shield").b == "luck"'));
 ok('old rule: yesterday -> streak + 1', (await login({}, 1, 9)).streak == 10);
 ok('old rule: one missed day -> back to 1', (await login({}, 2, 9)).streak == 1);
 let r = await login(T, 2, 9); ok('Streak Shield: one missed day -> the streak carries on (10), best follows', r.streak == 10 && r.best == 10, r);
 ok('Streak Shield: two missed days -> back to 1 (best kept)', (r = await login(T, 3, 9)).streak == 1 && r.best == 9, r);
 ok('Streak Shield: yesterday still just + 1', (await login(T, 1, 9)).streak == 10);
 ok('already visited today -> nothing to do, with or without the node', (await login(T, 0, 9)) == null && (await login({}, 0, 9)) == null);
 ok('a streak of 1 with one missed day stays 1 (nothing to protect)', (await login(T, 2, 1)).streak == 1);
 ok('the last-visit date is today in every case', await E('(()=>{ ' + D + ' return WLP.login({...' + P + ', ptree:' + JSON.stringify(T) + ', login:{last:day(2), streak:4, best:4}}).login.last == day(0); })()'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
