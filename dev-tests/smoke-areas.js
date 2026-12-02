// P1f: Kingdom areas smoke test at a phone (390x844) and a Chromebook (1366x768) size: the Kingdom, the castle (Forge + Throne Hall at level 12),
// a raid (first raid, floor 1, then the boss floor), the Abyss (floor 1), walking + throwing a few seconds in each. Prints errors only.
const L = require('./lib.js');
const run = async (w, h) => { const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:w, height:h}}}); await world(); const res = [];
  const play = async (n) => { for (let i = 0; i < 10; i++) { await D('d.p.x += 6; d.p3.throwAt(d.p.x + 200, d.p.y, .5)'); await p.waitForTimeout(250); for (let j = 0; j < 10; j++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } } res.push(n + ' ok'); };
  const step = async (n, s) => { try { await D(s); await p.waitForTimeout(800); await play(n); } catch (e) { res.push(n + ' FAILED: ' + e.message.slice(0, 160)); } };
  await D('window.Arcade.immortal = true; d.W.respAt = "arena"'); await play('Kingdom');
  await step('castle forge L12', 'wm.adm.interior("enter", "forge", 12)'); await step('throne hall L12', 'wm.adm.interior("leave"); wm.adm.interior("enter", "keep", 12)');
  await step('raid floor 1', 'wm.adm.interior && wm.adm.interior("leave"); SG.raidAdm.enter(1, 0)'); await step('raid boss floor', 'SG.raidAdm.boss && SG.raidAdm.boss()');
  await step('abyss floor 1', 'SG.leaveRun && SG.leaveRun(); wm.adm.abyss("abyss", 1)');
  const e2 = errs.filter(e => !/Failed to load resource/.test(e)); console.log(`${w}x${h}: ` + res.join(' · ') + (e2.length ? '\n  ERRORS: ' + e2.slice(0, 6).join(' | ') : '\n  no console errors')); await b.close(); };
(async () => { await run(390, 844); await run(1366, 768); })();
