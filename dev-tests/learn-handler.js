// 28r: the shell's Learn answer handler with the Prestige Tree: shields keep the right-in-a-row run; a right answer on a second try is not counted and pays nothing.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, tickets:1000, earned:1e9, founderChk:1, rebirths:2, autoRb:false}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const grab = async tree => { await E(app + '.closeAll && ' + app + '.closeAll()'); await W(600); await E(app + '.setP({ptree:' + JSON.stringify(tree) + '})'); await E('(()=>{ const g = Arcade.games.snake, o = g._o || g.mount; g._o = o; g.mount = function (el, api) { window.__api = api; return o.apply(this, arguments); }; })()'); await E(app + '.open("snake")'); await W(1500); };
 const st = () => E('((' + app + '.P.stats || {}).sum || {}).eduRight || 0');
 await grab({}); await E(app + '._eduRun = 0'); await E('__api.edu(true); __api.edu(true); __api.edu(false)'); ok('no nodes: a wrong answer breaks the run', await E(app + '._eduRun') == 0);
 await grab({learn_shield2:true}); await E(app + '._eduRun = 0'); await E('__api.edu(true); __api.edu(true); __api.edu(false)'); let a = await E(app + '._eduRun'); await E('__api.edu(false)'); let c = await E(app + '._eduRun'); await E('__api.edu(false)'); let d = await E(app + '._eduRun');
 ok('Calm Mind: the first two wrong answers of a run keep the run at 2, the third breaks it', a == 2 && c == 2 && d == 0, {a, c, d});
 const r0 = await st(), t0 = await E(app + '.P.tickets'); await E(app + '._eduRun = 4'); await E('Arcade._eduNoBonus = true; __api.edu(true); Arcade._eduNoBonus = false');
 ok('a right answer on a second try: not counted, run unchanged, no tickets', (await st()) == r0 && (await E(app + '._eduRun')) == 4 && (await E(app + '.P.tickets')) == t0);
 await E('__api.edu(true)'); ok('a normal right answer still counts', (await st()) == r0 + 1 && (await E(app + '._eduRun')) == 5);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
