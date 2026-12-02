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
 // 5. Skyward: loads only when picked, has a way back, writes nothing of Classic
 const bestP = await E('JSON.stringify([' + app + '.P.best.bounce || 0, (' + app + '.P.stats.max || {}).bounceBest || 0])');
 await E(app + '.open("bounce")'); await W(800); await p.keyboard.press('2'); await W(1500);
 const a4 = await E('({sky:!!window.Arcade.bounceSky, canvas:!!document.querySelector("canvas"), btn:[...document.querySelectorAll("button")].filter(b => /^(Classic|Skyward)/.test(b.textContent)).length})'); ok('Skyward loads when picked', a4.sky && a4.canvas && a4.btn == 0, a4);
 await p.screenshot({path:__dirname + '/art/bounce-sky-shell.png'});
 const bestS = await E('JSON.stringify([' + app + '.P.best.bounce || 0, (' + app + '.P.stats.max || {}).bounceBest || 0])'); ok('Skyward wrote nothing into the Classic best score or bounceBest', bestS == bestP, [bestP, bestS]);
 await p.keyboard.press('Backspace'); await W(600); await p.keyboard.press('Space'); await W(1000); const s3 = await E('(()=>{ const a = ' + app + '; const s = a.snapFn && a.snapFn(); return {v:s && s.v}; })()'); ok('the way back from Skyward lands in Classic', s3.v === 1, s3);
 await E(app + '.closeAll()'); await W(400);

 // 6. the new files
 const nf = ['bounce-mode.js', 'bounce-rpg.js'].map(f => fs.readFileSync(__dirname + '/../' + f, 'utf8')).join('\n').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').replace(/\/\*.*?\*\//g, '');
 ok('no emoji in the new files', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(nf)); ok('the new files never write bounceBest or a Classic save', !/stat\([^)]*bounceBest/.test(nf) && !/snap\([^)]*v:\s*1[,}]/.test(nf));
 const adm = await E('(window.Arcade.admins.bounce || []).map(r => r.label)'); ok('Bounce Up has its own admin control for the preview, and only Bounce Up rows', adm.length == 1 && /Skyward preview/.test(adm[0]), adm);
 { const bad = errs.filter(e => !e.includes('Failed to load')); ok('no errors', bad.length == 0, bad.slice(0, 3)); } await b.close(); })();
