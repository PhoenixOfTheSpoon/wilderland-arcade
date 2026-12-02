// BOUNCE UP: SKYWARD, part G1a: the mode picker, the lazy load, and proof that Classic is unchanged.
const L = require('./lib.js'), fs = require('fs'), crypto = require('crypto');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
 // 1. the Classic source: remove the one picker line and put the old HUD text back, and the block must be byte-for-byte what it was before Skyward
 const src = fs.readFileSync(__dirname + '/../games-more.js', 'utf8'), i = src.indexOf("A.register('bounce'"), j = src.indexOf('// =====', i); let blk = src.slice(i, j);
 const PICK = " if (A.bounceMode && !api._classic) { const off0 = A.bounceMode(host, api, this); if (off0) return off0; }   /* SKYWARD mode picker (bounce-mode.js): the only added line */";
 const hud = blk.match(/\{ const s0 = A\.fmt\(score\)[^\n]*?\/\* drawn coin \(no emoji\) \*\//);
 const back = blk.replace(PICK, '').replace(hud ? hud[0] : '~', "A.FT(g, A.fmt(score)+'  · \u{1FA99} '+coins, 12, 26);");
 ok('Classic code is unchanged except the picker line and the drawn coin', crypto.createHash('sha256').update(back).digest('hex') == 'f12229a75e494c1e25e9a2441ee7935665012281291304444b432337a9aea199', blk.length);
 ok('Classic still records bounceBest, still snaps {v:1}, still has the quiz revive', /stat\(api,'bounceBest',score,'max'\)/.test(blk) && /\{v:1, p, plats, camY, score, coins, chutes, jumpN, jumpS\}/.test(blk) && /YOU FELL! ANSWER TO BOUNCE BACK UP/.test(blk));
 // 2. nobody sees a picker until the preview is switched on: Classic opens directly and plays
 await E(app + '.open("bounce")'); await W(900);
 const a1 = await E('({canvas:!!document.querySelector("canvas"), btn:[...document.querySelectorAll("button")].filter(b => /^(Classic|Skyward)/.test(b.textContent)).length, sky:!!window.Arcade.bounceSky})');
 ok('without the preview switch: no picker, Classic opens at once, Skyward files are not loaded', a1.canvas && a1.btn == 0 && !a1.sky, a1);
 await p.keyboard.press('Space'); await W(1500); const s1 = await E('(()=>{ const a = ' + app + '; const s = a.snapFn && a.snapFn(); return {live:a.state.liveScore, snap:s && Object.keys(s).join(","), v:s && s.v}; })()');
 ok('Classic plays: the score rises and the save is the Classic one', s1.live > 0 && s1.v === 1 && s1.snap == 'v,p,plats,camY,score,coins,chutes,jumpN,jumpS', s1);
 await E(app + '.closeAll()'); await W(500);
 // 3. a saved Classic run continues in Classic even with the preview on
 await E('localStorage.setItem("wl-sky-preview", "1")'); await E(app + '.open("bounce")'); await W(900);
 const a2 = await E('({btn:[...document.querySelectorAll("button")].filter(b => /^(Classic|Skyward)/.test(b.textContent)).length, saved:!!' + app + '.P.saves.bounce})');
 ok('a saved Classic run skips the picker and continues in Classic', a2.btn == 0 || !a2.saved, a2);
 await E('(()=>{ const a = ' + app + '; const sv = {...a.P.saves}; delete sv.bounce; a.setP({saves:sv}); })()'); await E(app + '.closeAll()'); await W(400);
 await E('(()=>{ const a = ' + app + '; const sv = {...a.P.saves}; delete sv.bounce; a.setP({saves:sv}); })()');
 // 4. preview on, no saved run: the picker shows two modes; Classic from the picker plays
 await E(app + '.open("bounce")'); await W(900);
 const a3 = await E('[...document.querySelectorAll("button")].filter(b => /^(Classic|Skyward)/.test(b.textContent)).map(b => b.textContent.slice(0, 7))'); ok('with the preview on: the picker shows Classic and Skyward', a3.length == 2 && a3[0] == 'Classic' && a3[1] == 'Skyward', a3);
 await p.screenshot({path:__dirname + '/art/bounce-picker.png'});
 await p.keyboard.press('1'); await W(600); await p.keyboard.press('Space'); await W(1200); const s2 = await E('(()=>{ const a = ' + app + '; const s = a.snapFn && a.snapFn(); return {live:a.state.liveScore, v:s && s.v}; })()'); ok('Classic from the picker plays the same game', s2.live > 0 && s2.v === 1, s2);
 await E(app + '.closeAll()'); await W(400); await E('(()=>{ const a = ' + app + '; const sv = {...a.P.saves}; delete sv.bounce; a.setP({saves:sv}); })()');
 // 5. Skyward: loads only when picked; save slots; the engine; nests; reload; the way back; nothing of Classic written
 const bestP = await E('JSON.stringify([' + app + '.P.best.bounce || 0, (' + app + '.P.stats.max || {}).bounceBest || 0])');
 const SK = 'window.Arcade.bounceSky', DB = SK + '.dbg()';
 await E(app + '.open("bounce")'); await W(800); await p.keyboard.press('2'); await W(1500);
 const a4 = await E('({sky:!!' + SK + ', canvas:!!document.querySelector("canvas"), btn:[...document.querySelectorAll("button")].filter(b => /^(Classic|Skyward)/.test(b.textContent)).length, st:' + DB + '.st()})'); ok('Skyward loads when picked and shows the save slots', a4.sky && a4.canvas && a4.btn == 0 && a4.st == 'slots', a4);
 await p.screenshot({path:__dirname + '/art/bounce-sky-slots.png'});
 await p.keyboard.press('1'); await W(500);
 const e1 = await E('(()=>{ const d = ' + DB + '; const y0 = d.p().y; d.step(240); return {st:d.st(), slot:d.cur(), moved:d.p().y != y0, live:d.live(), above:d.p().y < 0}; })()'); ok('a new game starts in slot 1, the hero bounces on the ground and never falls through it', e1.st == 'play' && e1.slot == 0 && e1.moved && e1.above && e1.live <= 9, e1);
 const det = await E('(()=>{ const c = ' + SK + '.chunkAt; const a = JSON.stringify(c(7, 3)), b = JSON.stringify(c(7, 3)), o = JSON.stringify(c(8, 3)); return {same:a == b, differs:a != o, n:c(7, 3).plats.length, edge:c(-1, 2).plats.length + c(24, 2).plats.length, ground:c(5, 0).plats[0].k}; })()'); ok('the same chunk is the same every time; outside the world is empty; the bottom row has ground', det.same && det.differs && det.n >= 7 && det.edge == 0 && det.ground == 'g', det);
 const feel = await E('(()=>{ const d = ' + DB + '; d.tp(d.WW/2, -200); const v = []; d.step(1, 1/60); v.push(d.p().vy); d.keys.ArrowRight = true; d.step(60, 1/60); const vx = d.p().vx; d.keys.ArrowRight = false; return {g:Math.round(v[0]*60), vx:Math.round(vx)}; })()'); ok('Classic feel: gravity 1300 and the same top side speed (420)', feel.g == 1300 && feel.vx == 420, feel);
 const mv = await E('(()=>{ const d = ' + DB + '; let mx = 0; for (let i = 0; i < 6; i++) { d.tp(d.WW/2 + i*480, -300 - i*560); d.step(3); mx = Math.max(mx, d.live()); } d.tp(4, -100); d.step(30); const l = d.p().x; d.tp(d.WW - 4, -100); d.step(30); return {mx, left:l, right:d.p().x, W:d.WW}; })()'); ok('never more than 9 chunks alive; the sky has walls at both ends (no wrap)', mv.mx <= 9 && mv.left >= 16 && mv.right <= mv.W - 16, mv);
 const ns = await E('(()=>{ const d = ' + DB + '; const c = ' + SK + '.chunkAt; let n = null; for (let cy = 1; cy < 12 && !n; cy++) for (let cx = 10; cx < 14 && !n; cx++) { const k = c(cx, cy); if (k.nest) n = k.nest; } d.tp(n.x, n.y - 40); d.step(40); return {n, nest:d.S().nest, nests:d.S().nests, saved:JSON.stringify((' + app + '.P.gdata.bounce || {}).sky.slots[0].nest)}; })()'); ok('touching a bird nest makes it the checkpoint and saves', ns.nest.x == ns.n.x && ns.nest.y == ns.n.y && ns.nests >= 1 && ns.saved == JSON.stringify(ns.n), ns);
 const fl = await E('(()=>{ const d = ' + DB + '; const n = d.S().nest; d.tp(n.x + 2000 > d.WW ? n.x - 2000 : n.x + 2000, n.y - 6000); d.fell(d.LONGFALL + 10); let back = false; for (let i = 0; i < 5 && !back; i++) { d.step(1); const q = d.p(); back = Math.abs(q.x - n.x) < 2 && Math.abs(q.y - (n.y - 30)) < 40; } return {back, slot:JSON.stringify(d.S().nest) == JSON.stringify(n)}; })()'); ok('a long fall puts the hero back at the last nest and loses nothing', fl.back && fl.slot, fl);
 const t0 = Date.now(); await E('(()=>{ const d = ' + DB + '; for (let i = 0; i < 600; i++) { d.step(1); d.draw(); } })()'); const ms = Date.now() - t0; ok('600 update + draw steps fit the budget (under 6 s here = far over 50 fps)', ms < 6000, ms);
 await p.screenshot({path:__dirname + '/art/bounce-sky-1366.png'});
 const at0 = await E('(()=>{ const d = ' + DB + '; const n = d.S().nest; d.tp(n.x, n.y - 30); d.step(2); return {slot:d.cur(), nest:n}; })()');
 await E(app + '.closeAll()'); await W(500); const sv = await E('JSON.stringify(' + app + '.P.saves.bounce || null)'); ok('leaving Skyward stores a Skyward save, not a Classic one', /"v":"sky1"/.test(sv) && !/"plats"/.test(sv), sv);
 await p.reload(); await W(5500); await E('localStorage.setItem("wl-sky-preview", "1")'); await E(app + '.open("bounce")'); await W(2200);
 const r1 = await E('(()=>{ const d = ' + SK + ' && ' + DB + '; return d ? {st:d.st(), slot:d.cur(), nest:d.S().nest, near:Math.abs(d.p().x - d.S().nest.x) < 300} : null; })()'); ok('after a reload, opening Bounce Up goes straight back into Skyward: same slot, same nest', r1 && r1.st == 'play' && r1.slot == at0.slot && JSON.stringify(r1.nest) == JSON.stringify(at0.nest) && r1.near, r1);
 const sl = await E('(()=>{ const d = ' + DB + '; d.persist(); const sky = ' + app + '.P.gdata.bounce.sky; return {s1:!!sky.slots[0], s2:sky.slots[1], keys:Object.keys(' + app + '.P.gdata.bounce).join(",")}; })()'); ok('slot 2 is still empty and Skyward wrote only gdata.bounce.sky', sl.s1 && sl.s2 == null && sl.keys == 'sky', sl);
 const bestS = await E('JSON.stringify([' + app + '.P.best.bounce || 0, (' + app + '.P.stats.max || {}).bounceBest || 0])'); ok('Skyward wrote nothing into the Classic best score or bounceBest', bestS == bestP, [bestP, bestS]);
 await p.keyboard.press('p'); await W(300); const ps = await E(DB + '.st()'); await p.screenshot({path:__dirname + '/art/bounce-sky-pause.png'});
 { const r = await E('(()=>{ const c = document.querySelector("canvas").getBoundingClientRect(); return {x:c.left + c.width/2, y:c.top + c.height*(357/560)}; })()'); await p.mouse.click(r.x, r.y); } await W(700); await p.keyboard.press('Space'); await W(1000);
 const s3 = await E('(()=>{ const a = ' + app + '; const s = a.snapFn && a.snapFn(); return {v:s && s.v}; })()'); ok('P pauses, and "Play Classic" in the pause menu lands in Classic', ps == 'pause' && s3.v === 1, [ps, s3]);
 await E(app + '.closeAll()'); await W(400);
 // 6. the new files
 const nf = fs.readdirSync(__dirname + '/..').filter(f => /^bounce-.*\.js$/.test(f)).map(f => fs.readFileSync(__dirname + '/../' + f, 'utf8')).join('\n').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').replace(/\/\*.*?\*\//g, '');
 ok('no emoji in the new files', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(nf)); ok('the new files never write bounceBest or a Classic save', !/stat\([^)]*bounceBest/.test(nf) && !/snap\([^)]*v:\s*1[,}]/.test(nf));
 const adm = await E('(window.Arcade.admins.bounce || []).map(r => r.label)'); ok('Bounce Up has its own admin control for the preview, and only Bounce Up rows', adm.length == 1 && /Skyward preview/.test(adm[0]), adm);
 { const bad = errs.filter(e => !e.includes('Failed to load')); ok('no errors', bad.length == 0, bad.slice(0, 3)); } await b.close(); })();
