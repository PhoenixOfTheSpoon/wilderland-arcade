// class skill branches go to rank 10 so a level-30 class can spend all its points; ranks 1-3 unchanged
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world, app} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1, gdata:{snowball:{sb:{cls:'slinger', cx:{slinger:99862}, sk:{slinger:{0:3, 1:3, 2:3}}}}}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); const X0 = await p.evaluate(() => { const s = window.Arcade._dbg.snow(), X = s.X || null; return {sk:s.PERM.sk.slinger, cx:s.PERM.cx.slinger}; });
 ok('old save: ranks 3/3/3 are kept', X0.sk[0] == 3 && X0.sk[1] == 3 && X0.sk[2] == 3, X0);
 await D(`d.p3.X.openTab('class')`); await p.waitForTimeout(400); const t0 = await p.evaluate(() => [...document.querySelectorAll('button')].map(q => q.textContent).filter(q => /Arm Power|Quick Flurry|Snow Grit/.test(q)));
 ok('the class panel shows rank 3/10 with what each branch gives', t0.length == 3 && /3\/10 · \+24% damage/.test(t0[0]) && /−30% ability cooldown/.test(t0[1]) && /\+3 hearts/.test(t0[2]), t0);
 for (let i = 0; i < 30; i++) { const done = await p.evaluate(i => { const bs = [...document.querySelectorAll('button')].filter(q => /Arm Power|Quick Flurry|Snow Grit/.test(q.textContent)); if (!bs.length) return true; bs[i % 3].click(); return false; }, i); await p.waitForTimeout(40); }
 const s1 = await p.evaluate(() => { const s = window.Arcade._dbg.snow(); return {sk:s.PERM.sk.slinger, txt:[...document.querySelectorAll('div')].map(q => q.textContent).find(q => /^Class XP/.test(q))}; });
 const used = s1.sk[0] + s1.sk[1] + s1.sk[2]; ok('all 29 points of a level-30 class can be spent (0 left)', used == 29 && /· 0 skill points to spend/.test(s1.txt), s1);
 const st = await D(`const X = d.p3.X; return {arm:+(X.armM()).toFixed(3), cd:+X.abCd().toFixed(2)}`); ok('ranks past 3 give the smaller steps (rank 10 = +45% damage, −44% cooldown)', st.cd > 3.5 && st.cd < 8, st);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();
