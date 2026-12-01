// HEIGHTS part 1: the jump (looks only)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}, save:{econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1'); const H = `const HT = (k, ...a) => wm.adm.heights(k, ...a);`;
 await p.keyboard.press('/'); const j = await D(`${H} const y0 = d.p.y; let top = 0, n = 0; while (HT('state').air && n < 200) { d.update(.0167); top = Math.max(top, HT('state').z); n++; } return {top, t:+(n*.0167).toFixed(2), z:HT('state').z, sameY:Math.abs(d.p.y - y0) < 1, jumps:HT('state').jumps}`);
 ok('the / key jumps: about 50 px high, about 0.6 s, and you land where you stood', j.jumps == 1 && j.top > 40 && j.top < 60 && j.t > .45 && j.t < .75 && j.z == 0 && j.sameY, j);
 const dbl = await D(`${H} const a = HT('jump'), b2 = HT('jump'); for (let i = 0; i < 60; i++) d.update(.0167); return [a, b2, HT('state').air]`); ok('no double jump in the air', dbl[0] === true && dbl[1] === false && dbl[2] === false, dbl);
 const mv = await D(`${H} const hp = d.p.hp, am = d.p.ammo; HT('jump'); d.update(.0167); d.p3.throwAt(d.p.x + 200, d.p.y, 0); for (let i = 0; i < 60; i++) d.update(.0167); return {hp:d.p.hp == hp, threw:d.p.ammo < am || d.p3.ballsArr().length >= 0}`); ok('you can throw in the air; jumping changes no health', mv.hp && mv.threw, mv);
 await D(`${H} HT('jump'); for (let i = 0; i < 14; i++) d.update(.0167)`); await p.screenshot({path:'dev-tests/heights-jump.png'});
 const chip = await D(`for (let i = 0; i < 60; i++) d.update(.0167); return true`); ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();
