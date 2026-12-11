// 31v: Sugar Siege terrain stage 5: Creative mode brushes for the nine new kinds of ground. They save as one character a tile (8, 9, a ... g), old maps
// (digits only) load and play exactly as before, a painted map plays with its ground, and a wall of candy crystal still gets a way through.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:820}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), C = window.WLSugar.creative, X = window.WLSugar.X; ' + s + ' })()');
 // an old map (digits only) saved before this update
 await S(`const old = {name:'My map 1', w:36, h:22, t:'', sp:[{x:35, y:11}], n:3}; let t = ''; for (let i = 0; i < 36*22; i++) t += (i % 37 == 5 ? '1' : i % 53 == 7 ? '4' : '0'); old.t = t; localStorage.setItem('wl-sugar-maps:cgtest', JSON.stringify([old, null, null, null, null, null])); window.__old = t;
   C.open({profKey:() => 'cgtest', maxLevel:() => 24, levelName:n => 'L' + n, hasRun:() => false, play:(cm, n, diff) => d.startLevel(n, diff, null, cm), closed:() => {}}); return 1;`);
 await p.waitForTimeout(300);
 let r = await S(`return {brushes:[...document.querySelectorAll('[data-brush]')].map(x => x.dataset.brush + ':' + x.textContent).join(), tips:[...document.querySelectorAll('[data-brush]')].every(x => x.title.length > 20), same:C._dbg().M().t == window.__old};`);
 ok('the editor has a "New ground" row with all nine brushes, each with its tooltip', r.brushes == '8:Grove floor,9:Caramel bog,10:Frosting snow,11:Gumdrop hill,12:Chocolate river,13:Sprinkle sand,14:Licorice brambles,15:Candy crystal,16:Lollipop stump' && r.tips, r);
 ok('an old map opens unchanged', r.same, r);
 // paint one tile of each with the mouse
 const cell = async (x, y) => p.evaluate(`(()=>{ const c = document.querySelector('canvas'); const cv = [...document.querySelectorAll('canvas')].find(q => q.style.cursor == 'crosshair'); const r = cv.getBoundingClientRect(), m = window.WLSugar.creative._dbg().M(), s = r.width/m.w; return {x:r.left + (${x} + .5)*s, y:r.top + (${y} + .5)*s}; })()`);
 const kinds = [8, 9, 10, 11, 12, 13, 14, 15, 16];
 for (let k = 0; k < kinds.length; k++) { await p.evaluate(`document.querySelector('[data-brush="${kinds[k]}"]').click()`); await p.waitForTimeout(60); const c = await cell(12 + k*2, 4); await p.mouse.click(c.x, c.y); await p.waitForTimeout(40); }
 r = await S(`const m = C._dbg().M(), at = x => m.t[4*m.w + x]; return {chars:[12, 14, 16, 18, 20, 22, 24, 26, 28].map(at).join(''), saved:JSON.parse(localStorage.getItem('wl-sugar-maps:cgtest'))[0].t.slice(4*36 + 12, 4*36 + 29)};`);
 ok('painting saves one character a tile: 8 9 a b c d e f g', r.chars == '89abcdefg', r);
 // a crystal wall across the whole map, then play it
 await p.evaluate(`document.querySelector('[data-brush="15"]').click()`); for (let y = 0; y < 22; y++) { const c = await cell(30, y); await p.mouse.click(c.x, c.y); }
 r = await S(`const m = JSON.parse(JSON.stringify(C._dbg().M())); C.close(true); d.startLevel(3, 'normal', null, m); const L2 = d.L, T = L2.T, GW = d.GW, F = d.field(L2, false); return {kinds:[12, 14, 16, 18, 20, 22, 24, 26, 28].map(x => T[4*GW + x]).join(), reach:L2.sp.every(s => F[s.y*GW + s.x] < 1e8), gap:[...Array(22).keys()].filter(y => T[y*GW + 30] != 15).length, forest:window.WLSugar.forest.isForest(L2)};`);
 ok('playing it: every kind of ground is on the field where it was painted (a grove floor tile makes it a forest map)', r.kinds == '8,9,10,11,12,13,14,15,16' && r.forest, r);
 ok('a candy crystal wall right across still gets a way through to the keep (the game opens one)', r.reach && r.gap >= 1, r);
 r = await S(`const m = JSON.parse(localStorage.getItem('wl-sugar-maps:cgtest'))[0]; m.t = window.__old; d.startLevel(3, 'normal', null, m); const T = d.L.T; let same = true; for (let i = 0; i < 36*22; i++) { const v = +window.__old[i]; if (T[i] != v && !(v == 0) && T[i] != 0) same = false; } return {same, rocks:[...T].filter(v => v == 1).length, trees:[...T].filter(v => v == 4).length, newT:[...T].filter(v => v >= 8).length};`);
 ok('an old map plays exactly as before: its rocks and trees, and no new ground', r.same && r.rocks > 5 && r.trees > 5 && r.newT == 0, r);
 await p.evaluate(`localStorage.removeItem('wl-sugar-maps:cgtest')`);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); })();
