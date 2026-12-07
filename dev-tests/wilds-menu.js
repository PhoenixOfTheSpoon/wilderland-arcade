// 25f: WILDS_IN_MENU = false: the menu lists Sugar Siege under EXTRAS and no row for The Wilds; the game itself still opens from code (tests)
const L = require('./lib.js'), fs = require('fs');
(async()=>{ let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const src = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8');
 ok('WILDS_IN_MENU is true (Jonah, Dec 7: turn the Wilds on)', /const WILDS_IN_MENU = true;/.test(src));
 ok('the row is the last one in EXTRAS, gold accent, behind the switch', /valFg:'#ff9ac8'\}\),\s*\/\*[^*]*\*\/\s*\.\.\.\(WILDS_IN_MENU \? \[I\('wilds', '◆', 'The Wilds',[^\]]*, true\)\] : \[\]\),\s*H\('PLAY TOGETHER'\)/.test(src.replace(/\n\s*/g, ' ')));
 for (const vp of [{width:1366,height:768}, {width:390,height:780}]) { const {b,p,errs,app} = await L.start({ctx:{viewport:vp}}); await p.evaluate(app + '.setState({menuOpen:true})'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const t = document.body.innerText; return {sugar:/Sugar Siege/.test(t), wilds:/The Wilds/.test(t), extras:/EXTRAS/.test(t), settings:/Settings/i.test(t)}; });
  ok(vp.width + ' wide: menu shows EXTRAS, Sugar Siege and The Wilds, and Settings is still there', r.sugar && r.extras && r.wilds && r.settings, r); await b.close(); }
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); })();
