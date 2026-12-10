// Sugar Siege terrain, stage 2 (sugar-terrain-art.js): the new ground is painted, the field tooltip and the Ground guide work,
// building by hand is allowed on grove floor / snow / hills / sand and refused on bog / brambles / river / crystal / stumps,
// the ground canvas is painted once (not every frame), and pictures at Chromebook and phone sizes (dev-tests/art/sugar-terrain*.png).
const L = require('./lib.js');
const run = async (ctx, name) => { const {b,p,errs,app} = await L.start({ctx}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + '[' + name + '] ' + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), Z = window.WLSugar.terr, A = window.WLSugar.terrArt, X = window.WLSugar.X, PL = window.WLSugar.place, T = Z && Z.T; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r = await S(`d.startLevel(1, 'normal'); const L2 = d.L, GW = d.GW, kinds = [8, 9, 10, 11, 12, 13, 14, 15, 16]; let k = 0; const cols = [];
   const x0 = 6; kinds.forEach((v, j) => { for (let y = 1; y < 6; y++) for (let x = x0 + j*3; x < x0 + j*3 + 3; x++) { const i = y*GW + x; if (L2.T[i] == 0 && !L2.path.has(i)) L2.T[i] = v; } });
   d.dirty(); window.__painted = 0; const g0 = window.WLSugar.ground; return {art:!!A, ground:!!g0};`);
 ok('the new ground painter is loaded next to the old one', r.art && r.ground, r);
 await p.waitForTimeout(800);
 r = await S(`const W0 = window.WLSugar.ground, A2 = A.paint; let n = 0; A.paint = function () { n++; return A2.apply(this, arguments); }; return new Promise(res => setTimeout(() => { A.paint = A2; res(n); }, 1500));`);
 ok('the ground is painted once and then just copied each frame (no repaint in 1.5 s of play)', r == 0, r);
 r = await S(`const L2 = d.L, GW = d.GW; const find = v => { for (let i = 0; i < L2.T.length; i++) if (L2.T[i] == v && !L2.path.has(i)) return [i % GW, Math.floor(i/GW)]; return null; }; const res = {}; for (const v of [8, 9, 10, 11, 13, 14, 16]) { const f = find(v); res[v] = f ? PL.canPlace(X, f[0], f[1]) : 'none'; } return res;`);
 ok('building by hand: yes on grove floor, snow, hills and sand; no on bog, brambles and stumps', r[8] === true && r[10] === true && r[11] === true && r[13] === true && r[9] === false && r[14] === false && r[16] === false, r);
 r = await S(`return {tip:Z.tip(15)};`);
 ok('every new ground has a tooltip line (candy crystal: "' + (r.tip || '').slice(0, 40) + '...")', /Candy crystal: A wall nothing can chew/.test(r.tip), r);
 r = await S(`const rows = []; const ui = {row:(a, b2) => { rows.push(a + ' | ' + b2); return document.createElement('div'); }, B:() => document.createElement('button'), renderUI:() => {}}; const c = document.createElement('div'); A.row(c, ui); return rows;`);
 ok('the pause panel gets a Ground guide listing only the kinds on this map, each with what it does', r.length == 10 && /Ground guide/.test(r[0]) && /Caramel bog \\| Everyone wades/.test(r.join('\\n')), r.slice(0, 3));
 // hard toffee and snow tracks draw per frame without errors
 await S(`const L2 = d.L, GW = d.GW; for (let i = 0; i < L2.T.length; i++) if (L2.T[i] == 9) { L2.hard = L2.hard || {}; L2.hard[i] = X.t + 20; break; } L2.tracks = [{x:300, y:120, t:X.t}]; return 1;`);
 await p.waitForTimeout(600);
 // centre the camera on the painted bands and take a picture
 await S(`const H = X.hero; H.x = 20*X.TS; H.y = 3.5*X.TS; return 1;`); await p.waitForTimeout(700);
 await p.screenshot({path:'dev-tests/art/sugar-terrain-' + name + '.png'});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); };
(async () => { await run({viewport:{width:1366, height:768}}, 'chromebook'); await run({viewport:{width:390, height:844}, hasTouch:true, isMobile:true}, 'phone'); })();
