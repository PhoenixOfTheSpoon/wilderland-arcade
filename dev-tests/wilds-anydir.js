// 26l: THE WILDS: auto target shoots in any direction (side view); the step view's F hits the nearest enemy in any direction.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play, G = W.grid; ' + s + ' })()');
 const K = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms || 60); await p.keyboard.up(k); await p.waitForTimeout(80); };
 await K('Enter'); await p.waitForTimeout(300);
 const foe = 'q.foes.length = 0; q.foes.push({i:70, k:"moth", x:q.P.x + DX, y:q.P.y + DY, hx:0, hy:0, lo:q.P.x + DX, hi:q.P.x + DX, dir:1, hp:30, mode:"", bob:0, t:0}); q.P.inv = 99;';
 await D('d.S.cls = "mage"; q.go("road", {k:"spawn"}); ' + foe.replace(/DX/g, '30').replace(/DY/g, '-70') + ' return 1'); await p.waitForTimeout(1500);
 let r = await D('const e = q.foes.find(e => e.i == 70); return {hp:e ? e.hp : 0, n:q.foes.length}'); ok('SIDE, mage: an enemy up and to the right is shot (30 → less)', r.hp < 30, r);
 await D(foe.replace(/DX/g, '-6').replace(/DY/g, '-80') + ' return 1'); await p.waitForTimeout(1500);
 r = await D('const e = q.foes.find(e => e.i == 70); return {hp:e ? e.hp : 0}'); ok('SIDE, mage: an enemy almost straight above is shot', r.hp < 30, r);
 // step view
 r = await D('q.go("mill", {k:"spawn"}); return 1'); await p.waitForTimeout(600);
 r = await D('return !!G.state()'); 
 if (r) { r = await D('const g = G.state(); g.foes.length = 0; g.fx = 1; g.fy = 0; let spot = null; for (const [dx, dy] of [[-2,0],[0,-2],[0,2],[-1,-1],[-2,-2],[2,2]]) { spot = [g.x + dx, g.y + dy]; g.foes.push({i:90 + g.foes.length, k:"husk", x:spot[0], y:spot[1], dx:spot[0], dy:spot[1], hp:50, mode:"", ux:0, uy:0, hurt:0, dir:1}); } return g.foes.length'); await K('KeyF'); await p.waitForTimeout(300);
   r = await D('const g = G.state(); return {hurt:g.foes.filter(e => e.hp < 50).length, face:[g.fx, g.fy]}'); ok('STEP, mage facing right: F hits an enemy that is not in front', r.hurt == 1, r); } else ok('STEP: grid has a debug hook', false);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();
