// 29f + 29i: Deep Mines cash-outs worth 1e300+ tickets (they go straight up the currency ladder) now keep your best and post it to the leaderboard (Jonah: in-game best 1.00e300, board 100.0M since Nov 19).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const E = s => p.evaluate(s), P = app + '.P';
 await E('window.__posts = []; window.WLCloud = Object.assign(window.WLCloud || {}, {postScore:(g, row, cap) => { window.__posts.push({g, s:row.s, cap}); return Promise.resolve(); }, setTix:() => Promise.resolve(), top:() => Promise.resolve([]), saveProfile:() => Promise.resolve()}); ' + app + '.cloudUid = "u1"; ' + app + '.setState({cloud:true, admin:false}); ' + app + '.setP({username:"Phoenix", best:{...' + P + '.best, idle:1e8}})');
 let got = await E(app + '.grantTix("idle", 1e300, 3e299, "DEEP MINES")'); let r = await E('({best:' + P + '.best.idle, posts:window.__posts})');
 ok('a 1e300-ticket cash-out pays and raises the Deep Mines best', got > 0 && r.best == 3e299, r);
 ok('and posts it to the Deep Mines board', r.posts.some(x => x.g == 'idle' && x.s == 3e299), r.posts);
 await E('window.__posts = []; ' + app + '.setP({best:{...' + P + '.best, idle:1e300}})'); await E(app + '.grantTix("idle", 1e300, 5e10, "DEEP MINES")'); r = await E('({best:' + P + '.best.idle, posts:window.__posts})');
 ok('a smaller cash-out keeps the best and still posts the best (so a board that fell behind catches up)', r.best == 1e300 && r.posts.some(x => x.g == 'idle' && x.s == 1e300), r);
 await E('window.__posts = []; ' + app + '.setState({admin:true})'); got = await E(app + '.grantTix("idle", 1e300, 9e299, "DEEP MINES")'); r = await E('window.__posts');
 ok('admin mode still earns and posts nothing', got == 0 && !r.length, r); await E(app + '.setState({admin:false})');
 await E('window.__posts = []; ' + app + '.setP({best:{...' + P + '.best, snake:10}})'); await E(app + '.grantTix("snake", 5, 50, "SNAKE")'); r = await E('({best:' + P + '.best.snake, posts:window.__posts})');
 ok('normal small payouts work as before', r.best == 50 && r.posts.some(x => x.g == 'snake' && x.s == 50), r);
 // 29i: once a day after signing in, saved bests are posted (in admin mode too: it only posts what was already earned)
 await E('localStorage.removeItem("wl-bsync-u1"); window.__posts = []; ' + app + '.setState({admin:true}); ' + app + '.setP({best:{...' + P + '.best, idle:1e300, snake:50}})'); await E(app + '.syncBests()'); await p.waitForTimeout(400 * 45);
 r = await E('window.__posts'); ok('the daily sync posts every saved best, even in admin mode', r.some(x => x.g == 'idle' && x.s == 1e300) && r.some(x => x.g == 'snake' && x.s == 50) && r.every(x => x.cap > 0), r.length);
 await E('window.__posts = []; ' + app + '.syncBests()'); await p.waitForTimeout(1500); ok('only once a day', (await E('window.__posts.length')) == 0);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
