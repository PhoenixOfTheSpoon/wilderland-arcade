// 33b: a puck resting in the player's half must never be moved by the game (it used to be pushed toward the middle, off the player's mallet, into the player's goal).
const L = require('./lib.js');
(async () => { const {b, p, errs, app} = await L.start({}); let bad = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) bad++; };
  await p.evaluate(app + '.open("airhockey")'); await p.waitForTimeout(1500);
  const H = s => p.evaluate('(()=>{ const h = window.Arcade._dbg.hockey; const s = h.s(); ' + s + ' })()');
  await H('h.start(); return 1'); await p.waitForTimeout(900);
  // the report: mallet in front of the goal, puck at rest behind it
  await H('s.me.x = 200; s.me.y = 500; s.puck.x = 200; s.puck.y = 560; s.puck.vx = 0; s.puck.vy = 0; return 1');
  await p.waitForTimeout(6000);
  let r = await H('return {x:Math.round(s.puck.x), y:Math.round(s.puck.y), v:Math.hypot(s.puck.vx, s.puck.vy), sAi:s.sAi, st:s.st}');
  ok('puck at rest behind your mallet stays put for 6 seconds', r.x == 200 && r.y == 560 && r.v < 1, r); ok('no goal against you', r.sAi == 0 && r.st == 'play', r);
  // resting against your end wall beside the goal
  await H('s.me.x = 200; s.me.y = 400; s.puck.x = 60; s.puck.y = 584; s.puck.vx = 0; s.puck.vy = 0; return 1'); await p.waitForTimeout(4000);
  r = await H('return {x:Math.round(s.puck.x), y:Math.round(s.puck.y), sAi:s.sAi}'); ok('puck at rest on your end wall stays put', r.x == 60 && r.y == 584 && r.sAi == 0, r);
  // the CPU's half still never leaves a dead puck lying
  await H('s.me.x = 200; s.me.y = 520; s.puck.x = 30; s.puck.y = 20; s.puck.vx = 0; s.puck.vy = 0; return 1'); await p.waitForTimeout(4000);
  r = await H('return {x:Math.round(s.puck.x), y:Math.round(s.puck.y)}'); ok('a dead puck in the CPU corner still gets moving', r.x != 30 || r.y != 20, r);
  const real = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', real.length == 0, real); await b.close(); process.exit(bad ? 1 : 0); })();
