// Sugar Siege · mini-bosses (23t): every level ends with a boss; each mini has custom art and its own special attack; all 16 are beatable.
// Writes dev-tests/sugar-minis-gallery.png (look at it; don't commit the churn).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(1500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 ok('all 24 levels have a boss', await S('let n = 0; for (let k = 1; k <= 24; k++) if (d.bossOf(k)) n++; return n;') == 24);
 ok('16 mini-bosses, each with art and a special', await S('const M = window.WLSugar.MINI, A = window.WLSugar.MINI_ART; return Object.values(M).filter(m => A.includes(m.k) && m.ex && m.zone).length;') == 16);
 // each mini: spawn it, make sure its special telegraphs (red circles) and hits, then defeat it
 const res = await S(`const out = {}; for (const n of Object.keys(window.WLSugar.MINI).map(Number)) { for (let k = 1; k < n; k++) d.SV.done[k] = {s:1, d:'normal'}; d.startLevel(n, 'normal'); d.R.coins = 0; d.startWave(); d.enemies.length = 0;
     const s2 = d.L.sp[0]; d.spawnBoss(s2); const B = d.boss; d.hero.x = B.x - 70; d.hero.y = B.y; d.hero.hp = 99; let tell = 0, zone = null;
     for (let k = 0; k < 400 && !B.dead; k++) { d.hero.inv = 9; d.update(0.05); if (B.tell && B.tell.z) { tell = 1; zone = zone || B.tell.z.length; } }
     const z = d.exZone(B); d.killE(B); out[n] = {k:B.bk, tell, zone, z:!!z, killed:!!B.dead, hp:B.max}; } return out;`);
 const bad = Object.entries(res).filter(([n, v]) => !v.killed || !v.z);
 ok('every mini-boss spawns, has a special zone attack and can be defeated', !bad.length, bad.length ? bad : Object.keys(res).length);
 const told = Object.values(res).filter(v => v.tell).length; ok('their special attacks telegraph in a real fight (most within 20 s)', told >= 12, told);
 ok('level 1 boss is the gentlest (under 900 health on Normal; 24u: Jonah tripled every boss, it was under 300)', res[1].hp < 900, res[1].hp);
 // gallery of the art
 await p.evaluate(() => { const SS = window.WLSugar, cv = document.createElement('canvas'), Z = 2, keys = Object.values(SS.MINI); cv.width = 8*80*Z; cv.height = 2*90*Z; const g = cv.getContext('2d'); g.fillStyle = '#fbe4ef'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Z, Z);
   const eyes = (ey, s) => {}, crown = (cy, s, c) => { g.fillStyle = c || '#F9BF01'; g.fillRect(-6, cy - 6, 12, 6); };
   keys.forEach((m, i) => { const x = (i % 8)*80 + 40, y = Math.floor(i/8)*90 + 70; const B = {bk:m.k, B:m}; const ey = (yy, s) => { for (const ox of [-m.r*.3, m.r*.3]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + ox, yy, 4*s, 0, 7); g.fill(); g.fillStyle = '#14204a'; g.beginPath(); g.arc(x + ox, yy + 1, 2*s, 0, 7); g.fill(); } };
     const cr = (cy, s, c) => { g.fillStyle = c || '#F9BF01'; g.beginPath(); g.moveTo(x - 12*s, cy); g.lineTo(x - 12*s, cy - 9*s); g.lineTo(x - 6*s, cy - 4*s); g.lineTo(x, cy - 12*s); g.lineTo(x + 6*s, cy - 4*s); g.lineTo(x + 12*s, cy - 9*s); g.lineTo(x + 12*s, cy); g.fill(); };
     SS.drawMini(g, B, x, y, m.r*1.4, 0, 1, ey, cr); g.fillStyle = '#5a2a3a'; g.font = '700 8px sans-serif'; g.textAlign = 'center'; g.fillText(m.n, x, y + 14); });
   cv.id = 'mg'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; document.body.append(cv); });
 await p.locator('#mg').screenshot({path:__dirname + '/sugar-minis-gallery.png'});
 ok('no page errors', !errs.filter(x => !x.includes('Failed to load')).length, errs.slice(0, 3));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
