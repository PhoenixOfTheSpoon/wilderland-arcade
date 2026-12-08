// 26r: THE WILDS: opened before the account has signed in, the title must not show the walks as gone for good; they appear when the key changes.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 const key0 = await E(app + '.profKey()'); await E('localStorage.setItem("wl-wilds-v1:" + ' + JSON.stringify(key0) + ' + ":cloud:u123", JSON.stringify({v:1, cur:0, slots:[{v:1, lvl:111, xp:579, pts:0, st:{grit:20, edge:50, pace:50, wits:100}, cls:"mage", hp:20, flask:29, cin:8651, at:{a:"halt", k:"spawn"}, seen:{start:1}, abil:{}, dogN:0, tier:6, glow:1678, t:5}, null, null]}))');
 await E(app + '.openWilds()'); await W(2500); let r = await E('(()=>{ const d = WLWilds._dbg(); return {scr:d.scr, lvl:d.SV.slots[0] && d.SV.slots[0].lvl}; })()'); ok('signed out: slot 1 looks empty (the walk is under the account key)', r.scr == 'title' && !r.lvl, r);
 await p.keyboard.press('Enter'); await W(400); r = await E('WLWilds._dbg().scr'); ok('first Enter does NOT start a new walk over it', r == 'title', r);
 await E(app + '.cloudUid = "u123"'); await W(1300); r = await E('(()=>{ const d = WLWilds._dbg(); return {lvl:d.SV.slots[0] && d.SV.slots[0].lvl, wits:d.SV.slots[0] && d.SV.slots[0].st.wits}; })()'); ok('the account signs in: the level 111 walk appears by itself', r.lvl == 111 && r.wits == 100, r);
 await p.keyboard.press('Enter'); await W(600); r = await E('(()=>{ const d = WLWilds._dbg(); return {scr:d.scr, lvl:d.S && d.S.lvl, tier:d.S && d.S.tier}; })()'); ok('Enter continues that walk', r.scr == 'play' && r.lvl == 111 && r.tier == 6, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
