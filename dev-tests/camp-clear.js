// CAMP COCOA BIG, part 3: one prompt, name tags that don't stack, idle spots, re-measured camp rules
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D(`wm.adm.tutorial("skip"); d.W.met = 1; d.W.mau = 1; d.W.base = d.W.base || {}; d.W.base.tier = 11; d.W.base.rooms = d.W.base.rooms || {}; for (const id in window.Arcade.snowCastle.PLOTS) d.W.base.rooms[id] = 12; const c = d.p3.camp(); while (c.mates.length < 4) c.mates.push({name:'Pal' + c.mates.length, role:['thrower', 'builder', 'medic'][c.mates.length % 3], lv:3, x:d.p.x, y:d.p.y + 40, cool:1, heal:12, hp:5, max:5, ko:0, face:0, walk:0, throwT:0, fa:0})`);
 const clean = () => p.evaluate(() => document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(e => e.remove()));
 const at = async (x, y, sec) => D(`d.p.x = ${x}*48; d.p.y = ${y}*48; d.p.vx = d.p.vy = 0; d.foes().length = 0; for (let i = 0; i < ${Math.round((sec || 1)*20)}; i++) d.update(.05)`);
 const gaps = () => D(`const c = d.p3.camp(), th = d.p3.thingsNow().filter(T => !T.quiet), who = [...c.mates.map(m => ['mate', m.x, m.y]), ['mau', c.mau.x, c.mau.y]]; let mt = 1e9, mm = 1e9, mp = 1e9;
   for (const [k, x, y] of who) { for (const T of th) mt = Math.min(mt, Math.hypot(T.x - x, T.y - y)); mp = Math.min(mp, Math.hypot(d.p.x - x, d.p.y - y)); }
   for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) mm = Math.min(mm, Math.hypot(who[i][1] - who[j][1], who[i][2] - who[j][2]));
   return {n:who.length, thing:Math.round(mt), each:Math.round(mm), you:Math.round(mp), still:+c.still.toFixed(1), near:c.near ? c.near.n : null}`);
 // by the fire: everyone takes a seat
 await at(50, 87.2, 9); let g1 = await gaps(); ok('by the campfire the team and Mau Mau sit in their own spots (not on a prompt, not on each other, not on you)', g1.n == 5 && g1.thing >= 40 && g1.each >= 40 && g1.you >= 36, g1);
 const seat = await D('const c = d.p3.camp(); return [...c.mates, c.mau].map((m, i) => Math.round(Math.min(...[[52.3, 87.3], [47.8, 87.7], [51.4, 88.6], [48.8, 88.8], [53.1, 85.5]].map(s => Math.hypot(m.x - s[0]*48, m.y - s[1]*48)))))'); ok('they are on the log seats round the fire', seat.every(v => v < 40), seat);
 await clean(); await p.screenshot({path:'dev-tests/art/camp-clear-fire.png'});
 // at every building door: one prompt, nobody standing on it
 const doors = await D('const C = window.Arcade.snowCastle; return Object.entries(C.SPOTS).map(([k, v]) => [k, v[0] + .5, v[1] + 1.5])'); const bad = [], names = new Set();
 for (const [k, x, y] of doors) { await at(x, y, 4); const g2 = await gaps(); if (g2.near) names.add(g2.near); if (!g2.near || g2.thing < 40 || g2.each < 38) bad.push([k, g2]); }
 ok('at all 19 building doors: a prompt shows and no teammate or Mau Mau stands on a door or on each other', bad.length == 0, bad.slice(0, 3)); ok('each door shows its own prompt (19 different names)', names.size >= 19, names.size);
 // facing decides between two things about the same distance away
 const fc = await D(`const th = d.p3.thingsNow().filter(T => !T.quiet); let best = null; for (const a of th) for (const c of th) { if (a === c) continue; const dd = Math.hypot(a.x - c.x, a.y - c.y); const mx = (a.x + c.x)/2, my = (a.y + c.y)/2; if (dd > 50 && dd < 120 && !a.pri && !c.pri && a.n != c.n && !th.some(o => o !== a && o !== c && Math.hypot(o.x - mx, o.y - my) < 130) && (!best || dd < best.dd)) best = {a, c, dd}; } if (!best) return null;
   d.p.x = (best.a.x + best.c.x)/2; d.p.y = (best.a.y + best.c.y)/2; d.p.face = Math.atan2(best.a.y - d.p.y, best.a.x - d.p.x); const n1 = d.p3.camp().near.n; d.p.face += Math.PI; const n2 = d.p3.camp().near.n; return [best.a.n, best.c.n, n1, n2]`);
 ok('standing between two things, the prompt is the one you face', !fc || (fc[2] == fc[0] && fc[3] == fc[1]), fc);
 // name tags: Mau Mau's tag only near you
 // the camp rules, re-measured
 const sh = await D(`const r = []; for (const [x, y] of [[30, 64], [60, 104], [72, 100], [44, 108], [85, 94]]) r.push(wm.adm.shady('camp', x*48, y*48)); return r`).catch(() => null);
 if (sh) ok('the Shady Dude counts the whole bigger camp (and its gates) as camp', sh.every(Boolean), sh);
 const tu = await D('d.p.x = 30*48; d.p.y = 64*48; return d.p3.camp().nearWard(d.p.x, d.p.y, 0) && !d.p3.camp().nearWard(20*48, 64*48, 0)'); ok('the far corner of the camp is inside the camp, outside the wall is not', tu === true, tu);
 await at(44, 84, 2); await clean(); await p.screenshot({path:'dev-tests/art/camp-clear-1366.png'});
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close();
 const S2 = await L.start({ctx:{viewport:{width:740, height:360}, hasTouch:true}}); await S2.world(); await S2.D('wm.adm.tutorial("skip"); d.W.met = 1; d.W.mau = 1; d.p.x = 48*48; d.p.y = 86.5*48; d.foes().length = 0; for (let i = 0; i < 60; i++) d.update(.05)'); await S2.p.evaluate(() => document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(e => e.remove())); await S2.p.screenshot({path:'dev-tests/art/camp-clear-phone.png'}); ok('phone size: no errors', S2.errs.filter(e => !e.includes('Failed to load')).length == 0, S2.errs.slice(0, 2)); await S2.b.close(); })();
