// 37f SUGAR SIEGE PICTURES (sugar-img.js): the Radish Rogue's animation set (Jonah's art, Dec 18). LOOK ONLY.
// 1 the atlas file is there, small, decodes at 1024 x 640; 2 nothing is fetched before the game opens, and the boss picture is fetched when its
// level starts; 3 the boss is drawn from the sprite in the real draw loop; 4 the right animation for each state (walk, idle, attack across a dash
// warning, special across a Root Burst warning, hurt at most once every 3 s), mirrored when walking left; 5 the defeat frames play where it fell;
// 6 a boss without a sheet is still drawn by code; 9 (37g) a sheet drawn from above TURNS to face the way it walks, a front-facing one never does; 7 with the picture BLOCKED the game draws the code radish and nothing breaks; 8 no numbers change.
// node -r ./dev-tests/disk-serve.js dev-tests/sugar-img.js   (screenshots: /home/claude/scratch/sugar-img-*.png)
const L = require('./lib.js'), fs = require('fs'), path = require('path');
let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 360) : '')); };
const real = e => !/ERR_FAILED|Failed to load resource/.test(e);
const SETUP = `for (let k = 1; k < 6; k++) d.SV.done[k] = {s:1}; d.startLevel(3, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]);`;
(async()=>{ fs.mkdirSync('/home/claude/scratch', {recursive:true});
 const f = path.join(__dirname, '..', 'art', 'sugar', 'boss-radish.webp'), size = fs.existsSync(f) ? fs.statSync(f).size : 0; ok('1 art/sugar/boss-radish.webp is there and under 200 KB', size > 0 && size < 200000, size);
 let o = await L.start({ctx:{viewport:{width:1366, height:768}}}); const asked = []; o.p.on('request', r => { if (/art\/sugar\/boss-/.test(r.url())) asked.push(r.url().split('/').pop().split('?')[0]); });
 const S = s => o.p.evaluate('(()=>{ const d = window.WLSugar._dbg(), I = window.WLSugar.img; ' + s + ' })()');
 await o.p.waitForTimeout(1500); ok('2 nothing from art/sugar/ is fetched before Sugar Siege opens', asked.length == 0, asked);
 await o.p.evaluate(o.app + '.openSugar()'); await o.p.waitForTimeout(2500);
 ok('2 opening the game (the map screen) still fetches no picture', asked.length == 0 && (await S('return !!I')), asked);
 await S(`for (let k = 1; k < 6; k++) d.SV.done[k] = {s:1}; d.startLevel(3, "normal");`); await o.p.waitForTimeout(1200);
 ok('2 starting level 3 fetches the Radish Rogue atlas and it loads', asked.join() == 'boss-radish.webp' && (await S('return I.state()["boss-radish"]')) == 'loaded', [asked, await S('return I.state()')]);
 await S('I("boss-cauli")'); await o.p.waitForTimeout(900); asked.length = 1;   /* the turning checks below need the cauliflower atlas too */
 const dim = await S('const im = I("boss-radish"); return [im.naturalWidth, im.naturalHeight]'); ok('1 the atlas decodes at 1024 x 640 (8 x 5 cells of 128)', dim[0] == 1024 && dim[1] == 640, dim);
 let r = await S(`d.startWave(); d.spawnBoss(d.L.sp[0]); const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r, keys:Object.keys(B).sort().join()};`);
 ok('8 the boss is the same boss: 700 x 1.35 x 1.06 x 3 health, speed 46, radius 16, no new fields on it', r.hp == Math.round(700*1.35*1.06*3) && r.sp == 46 && r.r == 16 && !/_|hurtCd|flip/.test(r.keys), r);
 await S('I.lastB = null'); await o.p.waitForTimeout(700); r = await S('return I.lastB');
 ok('3 the real draw loop draws the boss from the sprite, walking', r && r.key == 'boss-radish' && r.a == 'walk', r); const keysAfter = await S('return Object.keys(d.boss).sort().join()'); ok('3 drawing adds nothing to the boss object', !/_|hurtCd|flip|still/.test(keysAfter));
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-after.png'});
 // 4 states, on a canvas of our own so the game loop cannot race the check
 r = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), out = {}; const ink = () => { const p = g.getImageData(0, 0, 200, 200).data; let n = 0; for (let i = 3; i < p.length; i += 4) if (p[i] > 20) n++; g.clearRect(0, 0, 200, 200); return n; };
   const B = {bk:'radish', flash:0, freeze:0, root:0, tell:null}; let t = 100, x = 100;
   const step = (dx, dt) => { x += dx; t += dt; const okk = I.boss(g, B, x, 110, 16, t); return Object.assign({ok:okk, ink:ink()}, I.lastB); };
   step(1, .016); out.walk = step(1, .016); out.walkL = step(-1, .016); out.walkR = step(1, .016);
   B.tell = {k:'dash', t:.9, x:0, y:0}; out.atk0 = step(0, .016); B.tell.t = .45; out.atkMid = step(0, .016); B.tell.t = .01; out.atkEnd = step(0, .016);
   B.tell = {z:[{x:0, y:0, r:30}], t:1, max:1}; out.sp0 = step(0, .016); B.tell.t = .5; out.spMid = step(0, .016); B.tell = null;
   B.freeze = 1; out.frozen = step(1, .016); B.freeze = 0; B.cd = 1.5; for (let k = 0; k < 30; k++) step(0, .016); out.stood = step(0, .016); B.cd = .33; out.swing = step(0, .016); B.cd = .01; out.swingEnd = step(0, .016); B.freeze = 1; out.frozenStill = step(0, .016); B.freeze = 0; B.root = 1; out.rooted = step(0, .016); B.root = 0; B.cd = 3;
   B.flash = .1; out.hurt = step(1, .016); B.flash = 0; t += .5; out.afterHurt = step(1, .016); B.flash = .1; out.hurtAgainSoon = step(1, .016); t += 3; out.hurtLater = step(1, .016);
   out.none = I.boss(g, {bk:'nosuch', flash:0}, 100, 110, 17, t); out.noneInk = ink(); 
   // 37g the turning sheet (cauliflower, drawn from above): a second boss object walks down, then right, then up
   const C2 = {bk:'cauli', flash:0, freeze:0, root:0, tell:null}; let cx = 100, cy = 100; const go = (dx, dy, dt) => { cx += dx; cy += dy; t += dt; const okk = I.boss(g, C2, cx, cy, 24, t); return Object.assign({ok:okk, ink:ink()}, I.lastB); };
   if (I.state()['boss-cauli'] != 'loaded') { out.cauli = I.state()['boss-cauli']; return out; }
   go(0, 1, .016); for (let k = 0; k < 40; k++) go(0, 1, .016); out.down = go(0, 1, .016); out.right1 = go(1, 0, .016); for (let k = 0; k < 60; k++) go(1, 0, .016); out.right = go(1, 0, .016);
   for (let k = 0; k < 60; k++) go(0, -1, .016); out.up = go(0, -1, .016); for (let k = 0; k < 60; k++) go(-1, 0, .016); out.left = go(-1, 0, .016);
   C2.tell = {k:'pound', t:.55, x:cx, y:cy, r:110}; out.pound = go(0, 0, .016); C2.tell = {z:[{x:0, y:0, r:30}], t:.5, max:1}; out.toss = go(0, 0, .016); C2.tell = null; return out;`);
 ok('4 walking: the walk frames, drawn (ink on the canvas)', r.walk.ok && r.walk.a == 'walk' && r.walk.ink > 800, r.walk);
 ok('4 (37j) the radish is now drawn from above: walking left it starts to turn (not mirrored in one frame)', Math.abs(r.walkL.rot - r.walk.rot) > .05 && Math.abs(r.walkL.rot - r.walk.rot) < .2, [r.walk.rot, r.walkL.rot]);
 ok('4 a dash warning plays ATTACK once across the warning (frame 0, then 4, then 7)', r.atk0.a == 'attack' && r.atk0.n == 0 && r.atkMid.n == 4 && r.atkEnd.n == 7, [r.atk0.n, r.atkMid.n, r.atkEnd.n]);
 ok('4 a Root Burst warning (red circles) plays SPECIAL (frame 0, then 4)', r.sp0.a == 'special' && r.sp0.n == 0 && r.spMid.n == 4, [r.sp0, r.spMid]);
 ok('4 frozen, or standing still with its next hit far off: IDLE', r.frozen.a == 'idle' && r.stood.a == 'idle', [r.frozen.a, r.stood.a]);
 ok('12 (37j, "it not be doing anything") standing still and about to hit (the keep, a troop): ATTACK winds up as its timer runs out and ends as the hit lands', r.swing.a == 'attack' && r.swing.n == 4 && r.swingEnd.a == 'attack' && r.swingEnd.n == 7, [r.swing, r.swingEnd]);
 ok('12 frozen or rooted it does not swing', r.frozenStill.a == 'idle' && r.rooted.a == 'idle', [r.frozenStill.a, r.rooted.a]);
 ok('4 a hit plays HURT, then walking again; a second hit within 3 s does not; a later one does', r.hurt.a == 'hurt' && r.afterHurt.a == 'walk' && r.hurtAgainSoon.a == 'walk' && r.hurtLater.a == 'hurt', [r.hurt.a, r.afterHurt.a, r.hurtAgainSoon.a, r.hurtLater.a]);
 ok('6 a boss with no sheet (a made-up one): nothing drawn, false, so the code body is used', r.none === false && r.noneInk == 0, [r.none, r.noneInk]);
 const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < .02;
 ok('9 the cauliflower (drawn from above) walking DOWN is not turned, and is drawn', r.down && r.down.ok && near(r.down.rot, 0) && r.down.a == 'walk' && r.down.ink > 2000, r.down);
 ok('9 turning right it swings round (one frame turns at most 7 rad/s x 0.016 s), then faces right', r.right1 && Math.abs(r.right1.rot) > .05 && Math.abs(r.right1.rot) <= 7*.016 + .001 && near(r.right.rot, -Math.PI/2), [r.right1 && r.right1.rot, r.right && r.right.rot]);
 ok('9 walking up it faces up; walking left it faces left', r.up && near(r.up.rot, Math.PI) && near(r.left.rot, Math.PI/2), [r.up && r.up.rot, r.left && r.left.rot]);
 ok('9 its Pound warning plays SPECIAL (the ground slam) and its Floret Toss warning plays ATTACK', r.pound && r.pound.a == 'special' && r.pound.n == 4 && r.toss.a == 'attack' && r.toss.n == 4, [r.pound, r.toss]);
 // 5 defeat
 r = await S(`const B = d.boss, n0 = d.fx.filter(f => f.spr).length; d.killE(B); const f = d.fx.find(q => q.spr); return {n0, spr:f && f.spr, t:f && f.t, x:f && f.x == B.x, boss:!!d.boss};`);
 ok('5 defeating the boss leaves its defeat animation where it fell (about 1.6 s)', r.n0 == 0 && r.spr == 'boss-radish' && r.t > 1.3 && r.t < 1.8 && r.x && !r.boss, r);
 await o.p.waitForTimeout(400); await o.p.screenshot({path:'/home/claude/scratch/sugar-img-defeat.png'}); await o.p.waitForTimeout(1800);
 ok('5 it plays out and is gone, with no page errors', (await S('return d.fx.filter(f => f.spr).length')) == 0 && o.errs.filter(real).length == 0, o.errs.filter(real).slice(0, 3));
 r = await S(`d.enemies.length = 0; d.startLevel(6, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r};`); await o.p.waitForTimeout(900); const c6 = await S('return I.lastB');
 ok('9 level 6: the real loop draws the Cauliflower Colossus from its sprite; health 1800 x 1.35 x 1.12 x 3, speed 20, radius 24 unchanged', c6 && c6.key == 'boss-cauli' && r.hp == Math.round(1800*1.35*1.12*3) && r.sp == 20 && r.r == 24, [c6, r]);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-cauli.png'}); const bp = await S('return [d.boss.x, d.boss.y]');
 r = await S(`for (let k = 6; k < 12; k++) d.SV.done[k] = {s:1}; d.enemies.length = 0; d.startLevel(9, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r};`); await o.p.waitForTimeout(1200); const c9 = await S('return I.lastB');
 ok('10 level 9: the real loop draws the Beetroot Baron from its sprite (fetched when the level started); health 1700 x 1.35 x 1.18 x 3, speed 24, radius 20 unchanged', c9 && c9.key == 'boss-beet' && asked.join() == 'boss-radish.webp,boss-beet.webp' && r.hp == Math.round(1700*1.35*1.18*3) && r.sp == 24 && r.r == 20, [c9, r, asked]);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-beet.png'});
 r = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), B = {bk:'beet', flash:0, freeze:0, root:0, tell:null}; let t = 500; I.boss(g, B, 100, 100, 20, t); B.tell = {k:'puddle', t:.5, x:0, y:0, r:40}; t += .016; I.boss(g, B, 100, 100, 20, t); const a = I.lastB.a; B.tell = {z:[{x:0, y:0, r:30}], t:.5, max:1}; t += .016; I.boss(g, B, 100, 100, 20, t); return [a, I.lastB.a];`);
 ok('10 its puddle warning plays ATTACK (the goblet) and its Beet Juice Wave plays SPECIAL', r[0] == 'attack' && r[1] == 'special', r);
 r = await S(`for (let k = 12; k < 15; k++) d.SV.done[k] = {s:1}; d.enemies.length = 0; d.startLevel(12, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r, shield:B.B.shield};`); await o.p.waitForTimeout(1200); const c12 = await S('return I.lastB');
 ok('11 level 12: the real loop draws the Eggplant Warlock from its sprite; health 2000 x 1.35 x 1.24 x 3, speed 26, radius 19, shield .5 unchanged', c12 && c12.key == 'boss-eggplant' && asked[2] == 'boss-eggplant.webp' && r.hp == Math.round(2000*1.35*1.24*3) && r.sp == 26 && r.r == 19 && r.shield == .5, [c12, r, asked]);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-eggplant.png'});
 r = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), B = {bk:'eggplant', flash:0, freeze:0, root:0, tell:null}; let t = 700; I.boss(g, B, 100, 100, 19, t); B.tell = {k:'warp', t:.45, x:100, y:100}; t += .016; I.boss(g, B, 100, 100, 19, t); const a = I.lastB.a; B.tell = {z:[{x:0, y:0, r:30}], t:.5, max:1}; t += .016; I.boss(g, B, 100, 100, 19, t); return [a, I.lastB.a];`);
 ok('11 its warp warning plays SPECIAL and its Hex Mark plays ATTACK', r[0] == 'special' && r[1] == 'attack', r);
 r = await S(`for (let k = 15; k < 18; k++) d.SV.done[k] = {s:1}; d.enemies.length = 0; d.startLevel(15, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r, armor:B.armor};`); await o.p.waitForTimeout(1200); const c15 = await S('return I.lastB');
 ok('13 level 15: the real loop draws the Pumpkin Juggernaut from its sprite; health 3200 x 1.35 x 1.30 x 3, speed 18, radius 26, armour .3 unchanged', c15 && c15.key == 'boss-pumpkin' && asked[3] == 'boss-pumpkin.webp' && r.hp == Math.round(3200*1.35*1.30*3) && r.sp == 18 && r.r == 26 && r.armor == .3, [c15, r, asked]);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-pumpkin.png'});
 r = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), B = {bk:'pumpkin', flash:0, freeze:0, root:0, tell:null}; let t = 900; I.boss(g, B, 100, 100, 26, t); B.tell = {k:'roll', t:.5, x:100, y:100}; t += .016; I.boss(g, B, 100, 100, 26, t); const a = I.lastB.a; B.tell = {z:[{x:0, y:0, r:30}], t:.5, max:1}; t += .016; I.boss(g, B, 100, 100, 26, t); return [a, I.lastB.a];`);
 ok('13 its roll warning plays SPECIAL (the crouch) and its Seed Spit plays ATTACK (the stomp)', r[0] == 'special' && r[1] == 'attack', r);
 // 12 in the real game: put the boss beside the keep and let it stand there
 r = await S(`const B = d.boss, K = d.X().KEEP(); B.x = K.x + 30; B.y = K.y; B.cd = 1.6; B.tell = null; B.exCd = 99; return 1;`); const seen = new Set(); for (let k = 0; k < 30; k++) { await o.p.waitForTimeout(100); const l = await S('return I.lastB && I.lastB.a'); l && seen.add(l); }
 ok('12 in the real loop a boss standing at the keep swings (attack frames seen between idles)', seen.has('attack'), [...seen]);
 r = await S(`for (let k = 18; k < 21; k++) d.SV.done[k] = {s:1}; d.enemies.length = 0; d.startLevel(18, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r};`); await o.p.waitForTimeout(1200); const c18 = await S('return I.lastB');
 ok('14 level 18: the real loop draws the Cabbage Queen from her sprite; health 3200 x 1.35 x 1.36 x 3, speed 22, radius 22 unchanged', c18 && c18.key == 'boss-cabbage' && asked[4] == 'boss-cabbage.webp' && r.hp == Math.round(3200*1.35*1.36*3) && r.sp == 22 && r.r == 22, [c18, r, asked]);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-cabbage.png'});
 r = await S(`const im = I('boss-cabbage'), c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const wid = i => { const p = g.getImageData((i % 8)*128, Math.floor(i/8)*128, 128, 128).data; let a = 128, b = 0; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (p[(y*128 + x)*4 + 3] > 40) { if (x < a) a = x; if (x > b) b = x; } return b - a; }; return [wid(0), wid(4), wid(12), wid(20), wid(28), wid(32)];`);
 ok('14 the Queen is the same size in the first frame of every animation (her attack sheet came 12% small and is evened out when packed)', Math.max(...r) - Math.min(...r) <= 4, r);
 r = await S(`for (let k = 21; k < 24; k++) d.SV.done[k] = {s:1}; d.enemies.length = 0; d.startLevel(21, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r, armor:B.armor};`); await o.p.waitForTimeout(1200); const c21 = await S('return I.lastB');
 ok('15 level 21: the real loop draws the Artichoke Knight from its sprite; health 3700 x 1.35 x 1.42 x 3, speed 28, radius 20, armour .4 unchanged', c21 && c21.key == 'boss-artichoke' && asked[5] == 'boss-artichoke.webp' && r.hp == Math.round(3700*1.35*1.42*3) && r.sp == 28 && r.r == 20 && r.armor == .4, [c21, r, asked]);
 r = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), B = {bk:'artichoke', flash:0, freeze:0, root:0, tell:null}; let t = 1100; I.boss(g, B, 100, 100, 20, t); B.tell = {k:'dash', t:.45, x:300, y:100}; for (let k = 0; k < 40; k++) { t += .016; I.boss(g, B, 100, 100, 20, t); } const a = I.lastB.a, rot = I.lastB.rot; B.tell = {z:[{x:0, y:0, r:30}], t:.5, max:1}; t += .016; I.boss(g, B, 100, 100, 20, t); return [a, rot, I.lastB.a];`);
 ok('15 its dash warning plays ATTACK facing the target (to the right: a quarter turn), its Thorn Ring plays SPECIAL', r[0] == 'attack' && Math.abs(r[1] + Math.PI/2) < .02 && r[2] == 'special', r);
 r = await S(`d.enemies.length = 0; d.startLevel(24, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {hp:B.max, sp:B.sp, r:B.r, phases:B.phases};`); await o.p.waitForTimeout(1200); const c24 = await S('return I.lastB');
 ok('16 level 24: the real loop draws THE BROCCOLI KING from his sprite; health 6500 x 1.35 x 1.48 x 3, speed 20, radius 28, 4 phases unchanged', c24 && c24.key == 'boss-king' && asked[6] == 'boss-king.webp' && r.hp == Math.round(6500*1.35*1.48*3) && r.sp == 20 && r.r == 28 && r.phases == 4, [c24, r, asked]);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-king.png'});
 // 17 (37o) the first eight mini-bosses
 const MINIS = [[1, 'pea', 200, 36, 13], [2, 'corn', 280, 32, 14], [4, 'onion', 520, 30, 15], [5, 'leek', 600, 34, 14], [7, 'cucumber', 820, 30, 16], [8, 'potato', 1050, 22, 19], [10, 'mushroom', 1150, 26, 16], [11, 'zucchini', 1300, 28, 16], [13, 'pepper', 1600, 34, 16], [14, 'bean', 1700, 38, 15], [16, 'garlic', 2300, 22, 19], [17, 'turnip', 2500, 24, 19], [19, 'parsnip', 2800, 36, 17], [20, 'iceberg', 3200, 20, 22], [22, 'asparagus', 3400, 30, 16], [23, 'chard', 4200, 26, 21]], mres = [];
 for (const [n, k, hp, sp, rr] of MINIS) { const q = await S(`d.enemies.length = 0; d.spawnQ.length = 0; d.startLevel(${n}, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); I.lastB = null; const B = d.boss; return {bk:B.bk, sp:B.sp, r:B.r, base:B.B.hp, mini:!!B.B.mini};`); await o.p.waitForTimeout(1100); const l = await S('return I.lastB'), st = await S(`return I.state()['boss-${k}']`); mres.push([n, k, q.bk == k && q.sp == sp && q.r == rr && q.base == hp && q.mini && st == 'loaded' && !!l && l.key == 'boss-' + k]); if (k == 'mushroom') await o.p.screenshot({path:'/home/claude/scratch/sugar-img-mini.png'}); }
 ok('17 each of the sixteen mini-bosses (levels 1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 20, 22, 23) is drawn from its sprite in the real loop, fetched when its level starts, with its speed, radius and base health unchanged', mres.every(q => q[2]) && asked.length == 23, [mres.filter(q => !q[2]), asked.length]);
 r = await S(`const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'), out = {}; let t = 2000; for (const [k, tell] of [['corn', {z:[{x:0, y:0, r:20}], t:.5, max:1}], ['pea', {z:[{x:0, y:0, r:20}], t:.5, max:1}], ['mushroom', {k:'warp', t:.4, x:0, y:0}], ['mushroom', {z:[{x:0, y:0, r:20}], t:.5, max:1}], ['leek', {k:'dash', t:.4, x:300, y:100}], ['potato', {k:'pound', t:.5, x:100, y:100, r:90}], ['zucchini', {z:[{x:0, y:0, r:20}], t:.5, max:1}]]) { const B = {bk:k, flash:0, freeze:0, root:0, tell:null}; I.boss(g, B, 100, 100, 15, t); B.tell = tell; t += .016; I.boss(g, B, 100, 100, 15, t); out[k + (tell.z ? ':z' : ':' + tell.k)] = I.lastB.a; } return out;`);
 ok('17 their warnings: Kernel Pop, Spore Burst and Zucchini Barrage play ATTACK; Pea Volley plays SPECIAL; the mushroom warp plays SPECIAL; the leek dash and the potato pound play ATTACK', r['corn:z'] == 'attack' && r['pea:z'] == 'special' && r['mushroom:warp'] == 'special' && r['mushroom:z'] == 'attack' && r['leek:dash'] == 'attack' && r['potato:pound'] == 'attack' && r['zucchini:z'] == 'attack', r);
 r = await S(`const have = []; for (let n = 1; n <= 24; n++) { d.enemies.length = 0; d.spawnQ.length = 0; d.startLevel(n, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); have.push(I.has('boss-' + d.boss.bk) ? 1 : 0); } return have.join('');`);
 ok('18 (37p) the boss of every one of the 24 levels has a sprite sheet; no page errors', r == '1'.repeat(24) && o.errs.filter(real).length == 0, [r, o.errs.filter(real).slice(0, 2)]); await o.b.close();
 // 7 picture blocked
 o = await L.start({ctx:{viewport:{width:1366, height:768}}}); await o.ctx.route(/art\/sugar\//, q => q.abort()); await o.p.evaluate(o.app + '.openSugar()'); await o.p.waitForTimeout(2500);
 const S2 = s => o.p.evaluate('(()=>{ const d = window.WLSugar._dbg(), I = window.WLSugar.img; ' + s + ' })()');
 await S2(SETUP + ' I.lastB = null;'); await o.p.waitForTimeout(900); r = await S2('return {last:I.lastB || null, st:I.state()["boss-radish"], boss:!!d.boss, hp:d.boss && d.boss.max}');
 ok('7 picture blocked: the boss is there, drawn by code (no sprite), the fetch is marked failed', r.last == null && r.st == 'failed' && r.boss && r.hp == Math.round(700*1.35*1.06*3), r);
 await o.p.screenshot({path:'/home/claude/scratch/sugar-img-before.png'});
 r = await S2(`d.killE(d.boss); return d.fx.filter(f => f.spr).length`); await o.p.waitForTimeout(500);
 ok('7 picture blocked: defeating it adds no sprite effect and nothing breaks', r == 0 && o.errs.filter(real).length == 0, [r, o.errs.filter(real).slice(0, 3)]);
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await o.b.close(); process.exit(fails ? 1 : 0); })();
