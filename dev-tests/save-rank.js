// 32f: which copy of a save wins. run: node dev-tests/save-rank.js "Wilderland Arcade.dc.html"
const fs=require('fs'); const s=fs.readFileSync(process.argv[2],'utf8');
const a=s.indexOf('const pickBest ='), b=s.indexOf('const idb = ');
const {pickBest, progCmp, cogBest}=new Function(s.slice(a,b)+'; return {pickBest, progCmp, cogBest};')();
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
