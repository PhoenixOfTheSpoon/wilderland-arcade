// 32f: which copy of a save wins. run: node dev-tests/save-rank.js "Wilderland Arcade.dc.html"
const fs=require('fs'); const s=fs.readFileSync(process.argv[2],'utf8');
const a=s.indexOf('const pickBest ='), b=s.indexOf('const idb = ');
const {pickBest, progCmp, cogBest}=new Function(s.slice(a,b)+'; return {pickBest, progCmp, cogBest};')();
const M=Number.MAX_VALUE, ok=(n,c)=>{ if(!c) process.exitCode=1; console.log((c?'PASS ':'FAIL ')+n); };
const main={lifeTix:M, rebirths:4, played:{a:500}, savedAt:100, gdata:{cog:{earned:9e6}}}, old={lifeTix:M, rebirths:4, played:{a:420}, savedAt:900, gdata:{cog:{earned:2e4}}};
ok('maxed tickets: the copy with more games played beats an older copy saved later', pickBest([old, main])===main);
ok('more Rebirths wins', pickBest([{lifeTix:M, rebirths:5, savedAt:1}, old])!==old);
ok('more lifetime tickets still wins', pickBest([{lifeTix:5,savedAt:9},{lifeTix:9,savedAt:1}]).lifeTix===9);
ok('a full tie picks the newest', pickBest([{lifeTix:5,savedAt:9},{lifeTix:5,savedAt:1}]).savedAt===9);
ok('a save you restored yourself wins', pickBest([main,{lifeTix:M,rebirths:2,pick:5,savedAt:1}]).pick===5);
ok('a copy from before a reset never comes back', pickBest([{...main},{lifeTix:0,wipeAt:500,savedAt:600}]).wipeAt===500);
ok('the best Cog Hollow factory is kept', cogBest(old,[old,main],0).gdata.cog.earned===9e6 && cogBest(main,[old,main],0)===main);
ok('no Cog factory from before a reset', cogBest({wipeAt:500,savedAt:600,gdata:{}},[main],0).gdata.cog===undefined);
