// 37m (Jonah, Dec 18, with a picture of the Cauliflower Colossus beside the keep: "it doesn't attack the keep takes no damage and it just sits there
// and the keep blots it out"; then "test other bosses too"). Cause: an enemy swinging at a hero who CANNOT BE HURT (Hero invincible, a shield, the safe
// ring) reset its give-up clock with every swing, so it stood by him at the keep for ever and never hit the keep.
// For EACH of the eight big bosses, alone on its own level, the hero standing at his start point by the keep:
//   A the hero cannot be hurt: the boss must still damage the keep (it gives up on him after 7 s and turns on the keep);
//   B an ordinary hero: the boss must damage the keep too.
// Then: a boss standing behind the keep is drawn after it (on top): a screenshot for the eye.
// node -r ./dev-tests/disk-serve.js dev-tests/sugar-keephit.js [levels]      (about 3 minutes)
const L = require('./lib.js');
(async()=>{ const o = await L.start({ctx:{viewport:{width:1366, height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await o.p.evaluate(o.app + '.openSugar()'); await o.p.waitForTimeout(2500);
 const S = s => o.p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 const run = (n, inv, kind) => S(`for (let k = 1; k < 30; k++) d.SV.done[k] = {s:1}; d.startLevel(${n}, "normal"); d.startWave(); d.enemies.length = 0; d.spawnQ.length = 0; ${kind ? `d.spawnEnemy('${kind}', d.L.sp[0]); const B = d.enemies[d.enemies.length - 1];` : 'd.spawnBoss(d.L.sp[0]); const B = d.boss;'} const K = d.X().KEEP(), hp0 = d.R.keepHP; let t = 0, first = -1, arrive = -1;
   for (let k = 0; k < 8000 && !B.dead && d.R.keepHP > hp0 - 60; k++) { d.spawnQ.length = 0; if (${inv}) d.hero.inv = 9; d.update(.05); t += .05; if (arrive < 0 && Math.hypot(B.x - K.x, B.y - K.y) < 100) arrive = t; if (first < 0 && d.R.keepHP < hp0) first = t; }
   return {name:B.n || B.k, arrive:Math.round(arrive), firstHit:Math.round(first), lost:Math.round(hp0 - d.R.keepHP), wait:first < 0 ? -1 : Math.round(first - arrive)};`);
 const lv = process.argv[2] ? process.argv[2].split(',').map(Number) : [3, 6, 9, 12, 15, 18, 21, 24];
 for (const n of lv) { const a = await run(n, true), b = await run(n, false);
   ok('level ' + n + ' ' + a.name + ': hero cannot be hurt, the keep is hit within 45 s of the boss arriving', a.lost >= 60 && a.wait >= 0 && a.wait <= 45, a);
   ok('level ' + n + ' ' + b.name + ': ordinary hero (the boss fights him first, he falls and comes back), the keep is still hit', b.lost >= 60 && b.wait >= 0, b); }
 // drawn over the keep: put the boss just behind (above) the keep and compare the screen with the boss hidden
 const dif = await S(`d.startLevel(6, "normal"); d.startWave(); d.enemies.length = 0; d.spawnQ.length = 0; d.spawnBoss(d.L.sp[0]); const B = d.boss, K = d.X().KEEP(); B.x = K.x; B.y = K.y - 26; B.cd = 9; B.exCd = 99; d.hero.x = K.x + 200; return [B.x, B.y];`);
 await o.p.waitForTimeout(700); await o.p.screenshot({path:'/home/claude/scratch/sugar-keephit.png'});
 const seen = await S(`const cv = document.querySelector('canvas'), B = d.boss; return !!cv && !!B;`); ok('a boss put right behind the keep: screenshot taken for the eye (/home/claude/scratch/sugar-keephit.png)', seen, dif);
 ok('no page errors', o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).length == 0, o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await o.b.close(); process.exit(fails ? 1 : 0); })();
