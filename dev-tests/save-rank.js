// 32f: which copy of a save wins. run: node dev-tests/save-rank.js "Wilderland Arcade.dc.html"
const fs=require('fs'); const s=fs.readFileSync(process.argv[2],'utf8');
const a=s.indexOf('const pickBest ='), b=s.indexOf('const idb = ');
const {pickBest, progCmp, cogBest, keepMerge}=new Function(s.slice(a,b)+'; return {pickBest, progCmp, cogBest, keepMerge};')();
globalThis.window = {WLTree:{cost:id => ({t1:100, t2:200, t3:400})[id] || 0}};
const M=Number.MAX_VALUE, ok=(n,c)=>{ if(!c) process.exitCode=1; console.log((c?'PASS ':'FAIL ')+n); };
const main={lifeTix:M, rebirths:4, played:{a:500}, savedAt:100, gdata:{cog:{earned:9e6, b:{}}}}, old={lifeTix:M, rebirths:4, played:{a:420}, savedAt:900, gdata:{cog:{earned:2e4, b:{}}}};
ok('maxed tickets: the copy with more games played beats an older copy saved later', pickBest([old, main])===main);
ok('more Rebirths wins', pickBest([{lifeTix:M, rebirths:5, savedAt:1}, old])!==old);
ok('more lifetime tickets still wins', pickBest([{lifeTix:5,savedAt:9},{lifeTix:9,savedAt:1}]).lifeTix===9);
ok('a full tie picks the newest', pickBest([{lifeTix:5,savedAt:9},{lifeTix:5,savedAt:1}]).savedAt===9);
ok('a save you restored yourself wins', pickBest([main,{lifeTix:M,rebirths:2,pick:5,savedAt:1}]).pick===5);
ok('a copy from before a reset never comes back', pickBest([{...main},{lifeTix:0,wipeAt:500,savedAt:600}]).wipeAt===500);
const fac = (n, x0, extra) => { const b = {}; for (let i = 0; i < n; i++) b[(x0 + i) + ',3'] = {t:'belt'}; return Object.assign({b, earned:n*10, coins:n}, extra || {}); };
const chrome = {savedAt:500, gdata:{cog:fac(30, 0)}}, laptop = {savedAt:900, gdata:{cog:fac(20, 100, {earned:99999})}}, older = {savedAt:400, gdata:{cog:fac(29, 0)}};
let r = cogBest(chrome, [laptop, chrome, older], 0); ok('two different factories: the newest save is the one you get, the other is kept as the spare', Object.keys(r.gdata.cog.b)[0] == '100,3' && r.gdata.cog2 && Object.keys(r.gdata.cog2.b).length == 30);
r = cogBest(laptop, [{savedAt:950, gdata:{cog:fac(30, 0, {at:950})}}, laptop], 0); ok('…whichever device was played last', Object.keys(r.gdata.cog.b)[0] == '0,3' && Object.keys(r.gdata.cog2.b)[0] == '100,3');
r = cogBest(chrome, [older, chrome], 0); ok('an older copy of the SAME factory is not kept as a spare', Object.keys(r.gdata.cog.b).length == 30 && !r.gdata.cog2);
r = cogBest({savedAt:990, gdata:{cog:fac(30, 0, {at:990}), cog2:fac(20, 100, {at:900})}}, [chrome], 0); ok('a spare already saved stays', r.gdata.cog2 && Object.keys(r.gdata.cog2.b)[0] == '100,3');
ok('no Cog factory from before a reset', cogBest({wipeAt:500,savedAt:600,gdata:{}},[main],0).gdata.cog===undefined);

// 33a: the tree and other only-growing things are merged, never lost
{ const active = {savedAt:900, rebirths:500, lifeTix:M, diaSpent:300, ptree:{t1:true, t2:true}, ach:['a', 'b'], tickets:7};
  const idle = {savedAt:950, rebirths:800, lifeTix:M, diaSpent:500, ptree:{t1:true, t3:true}, ach:['a', 'c'], diaBonus:4, tickets:99};
  const w = pickBest([active, idle]); const m = keepMerge(w, [active, idle], 0);
  ok('the idle copy with more Rebirths wins, but keeps every tree node bought on the other device', w === idle && m.ptree.t1 && m.ptree.t2 && m.ptree.t3 && m.diaSpent == 700);
  ok('Rebirths, bonus Diamond Stars and achievements take the most of any copy; tickets stay the winner\'s', m.rebirths == 800 && m.diaBonus == 4 && m.ach.length == 3 && m.tickets == 99);
  const m2 = keepMerge(active, [idle], 0); ok('the other device merges the same way', m2.rebirths == 800 && m2.ptree.t3 && m2.diaSpent == 700 && m2.tickets == 7);
  ok('a copy from before a reset adds nothing', Object.keys(keepMerge({savedAt:600, wipeAt:500, ptree:{}}, [idle, {savedAt:400, ptree:{t9:true}}], 0).ptree).length == 2 && !keepMerge({savedAt:600, wipeAt:1000, ptree:{}}, [idle], 0).ptree.t1);
  ok('nothing new to merge: the same object comes back unchanged in content', keepMerge(m, [active, idle], 0).diaSpent == 700); }
