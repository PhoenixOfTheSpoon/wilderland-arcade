// 24m: a Rebirth while a game is open must reset it (Deep Mines + any game that saves on leave / every 5 s). Bug from 24l.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const rebirth = () => p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({rbPopOff:true, tickets:window.WLP.rebirthNeed(${app}.P) * 2}); ` + app + `.checkRebirth(true)`);
 const idle = () => p.evaluate(`(()=>{ const I = ${app}.P.idle || {}; return {grid:(I.grid||[]).slice(0, 4), ore:I.ore, hires:I.hires, up:Object.keys(I.up||{}).length, gems:I.gems, best:I.best}; })()`);
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({idle:{v:1, ore:5e6, life:9e6, grid:[9,9,8,7,0,0,0,0,0,0,0,0], hires:6, up:{speed:5, value:4}, last:Date.now(), tix:{d:'',n:0}, gems:77, geodes:3, best:9}})`);
 await p.evaluate(app + `.open('idle')`); await p.waitForTimeout(2500);
 let r = await idle(); ok('Deep Mines opened with miners, ore and upgrades', r.grid[0] == 9 && r.ore > 1e6, r);
 await rebirth(); await p.waitForTimeout(2500);
 r = await p.evaluate(`({game:${app}.state.game, mounted:${app}.mounted})`); ok('after the Rebirth you are still on the Deep Mines screen', r.game == 'idle' && r.mounted == 'idle', r);
 await p.waitForTimeout(6000); await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(800);
 r = await idle(); ok('closing Deep Mines after the Rebirth does NOT write the old mine back (miners, ore, upgrades reset)', r.grid[0] <= 1 && r.grid[1] == 0 && r.ore < 1e5 && r.up == 0, r);
 ok('gems and the deepest level stay', r.gems == 77 && r.best == 9, r);
 await p.evaluate(app + `.open('idle')`); await p.waitForTimeout(2000); await p.evaluate(app + '.closeAll()'); await p.waitForTimeout(600);
 r = await idle(); ok('reopening: the reset held', r.grid[0] <= 1 && r.ore < 1e5 && r.up == 0, r);
 // a game that saves every 5 seconds (snapshot save)
 await p.evaluate(app + `.open('2048')`); await p.waitForTimeout(1500); for (const k of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowUp']) { await p.keyboard.press(k); await p.waitForTimeout(120); } await p.waitForTimeout(5500);
 const before = await p.evaluate(`!!(${app}.P.saves||{})['2048']`);
 await p.evaluate(`window.__oldSnap = JSON.stringify((${app}.P.saves||{})['2048'])`); await rebirth(); await p.waitForTimeout(400);
 r = await p.evaluate(`({saves:Object.keys(${app}.P.saves||{}), game:${app}.state.game})`);
 ok('a snapshot-saving game (2048): right after the Rebirth its old save is gone and you are still in it', before && !r.saves.includes('2048') && r.game == '2048', {before, ...r});
 await p.waitForTimeout(6000); r = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['2048']) !== window.__oldSnap`); ok('…and the old run is never written back', r, r);
 await p.evaluate(app + `.persist(true)`); await p.reload(); await p.waitForTimeout(2500); r = await idle(); ok('after a reload the Deep Mines reset still holds', r.grid[0] <= 1 && r.up == 0 && r.gems == 77, r);
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();
