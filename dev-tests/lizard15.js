// DOGMAGEDDON PAINTED MATERIALS (Jonah, Dec 18: nine textures he made; art/dog/*.webp). LOOK ONLY.
// 1 every picture file is there, small, and decodes; 2 with the pictures, every box piece of those materials wears its picture in every level;
// 3 with the pictures BLOCKED the game still opens, draws and plays with the old drawn look; 4 one picture missing: only that material falls back;
// 5 pictures that arrive LATE re-skin the pieces already standing; 6 the physics is the same with and without pictures.
// node -r ./dev-tests/disk-serve.js dev-tests/lizard15.js   (screenshots: /home/claude/scratch/liz15-*.png)
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 460) : '')); };
const CHECK = `(()=>{ const D = WLLiz._dbg, F = D.artFiles, out = {levels:0, painted:0, drawn:0, bad:[], mats:{}, others:0, brickBands:0, strawBands:0, mass:0};
  D.LEVELS.forEach((Lv, i) => { D.start(i); out.levels++; D.S().things.filter(t => t.kind == 'piece').forEach(t => { const mt = t.mesh.material, im = mt.map && mt.map.image, pic = !!(im && im.tagName == 'IMG'); out.mass += t.body.mass;
    if (!(t.mat in F) || !t.dim) { out.others++; if (pic) out.bad.push(Lv.id + ' ' + t.mat + ' has a picture'); return; }
    out.mats[t.mat] = (out.mats[t.mat] | 0) + 1; if (pic) { out.painted++; if (mt.color.getHex() != (t.mat == 'glass' ? 0xbfe0e0 : 0xffffff)) out.bad.push(Lv.id + ' ' + t.mat + ' wrong tint');   /* glass keeps its teal tint on purpose */ if (!im.naturalWidth) out.bad.push(Lv.id + ' ' + t.mat + ' empty picture'); } else out.drawn++;
    t.mesh.children.forEach(c => { if (c.userData.band && c.visible) { if (t.mat == 'brick') out.brickBands++; if (t.mat == 'straw') out.strawBands++; } }); }); });
  out.mass = Math.round(out.mass*1000)/1000; out.bad = out.bad.slice(0, 6); return out; })()`;
const open = async (routes, vp) => { const o = await L.start({ctx:{viewport:vp || {width:1100, height:680}}}); for (const [re, h] of routes || []) await o.ctx.route(re, h);
  const E = s => o.p.evaluate(s); await o.p.waitForTimeout(2500); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(o.app + '.openLiz()'); await o.p.waitForTimeout(4500);
  const gl = await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'); return Object.assign(o, {E, gl}); };
const shot = async (o, i, name) => { await o.E(`(()=>{ WLLiz._dbg.start(${i}); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); })()`); await o.p.waitForTimeout(900); await o.p.screenshot({path:'/home/claude/scratch/' + name + '.png'}); };
(async()=>{ fs.mkdirSync('/home/claude/scratch', {recursive:true});
 // 1 the files
 const dir = path.join(__dirname, '..', 'art', 'dog'), want = ['barrel', 'brick', 'glass', 'ice', 'metal', 'rubber', 'stone', 'straw', 'wood'], sizes = {}; let tot = 0;
 want.forEach(n => { const f = path.join(dir, n + '.webp'); sizes[n] = fs.existsSync(f) ? fs.statSync(f).size : 0; tot += sizes[n]; });
 ok('1 all nine picture files are in art/dog/', want.every(n => sizes[n] > 0), sizes); ok('1 the whole set is under 60 KB', tot < 60000, tot);
 let o = await open(); if (!o.gl) { console.log('SKIPPED: this test browser could not start WebGL'); await o.b.close(); return; }
 const dec = await o.E(`Promise.all(Object.values(WLLiz._dbg.artFiles).map(n => new Promise(r => { const im = new Image(); im.onload = () => r([n, im.naturalWidth, im.naturalHeight]); im.onerror = () => r([n, 0, 0]); im.src = 'art/dog/' + n + '.webp'; })))`);
 ok('1 every picture the game names decodes at 256 x 256', dec.length == 9 && dec.every(d => d[1] == 256 && d[2] == 256), dec);
 // 2 with the pictures
 ok('2 all nine pictures are loaded a few seconds after the game opens', Object.values(await o.E('WLLiz._dbg.art()')).every(Boolean), await o.E('WLLiz._dbg.art()'));
 const A = await o.E(CHECK);
 ok('2 every box piece of a painted material wears its picture (untinted, glass teal) in all ' + A.levels + ' levels', A.painted > 100 && A.drawn == 0 && A.bad.length == 0, A);
 ok('2 eight of the nine materials are used by today\'s levels (no level has a rubber piece yet: its picture waits for one)', Object.keys(A.mats).length == 8 && !A.mats.rubber, A.mats);
 ok('2 brick loses its drawn mortar bands (the picture has mortar); straw keeps its twine', A.brickBands == 0 && A.strawBands > 0, [A.brickBands, A.strawBands]);
 await o.E('WLLiz._dbg.start(0); WLLiz._dbg.run(3)'); ok('2 a level runs with the pictures on, no page errors', o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).length == 0, o.errs.filter(e => !/ERR_FAILED|Failed to load resource/.test(e)).slice(0, 3));
 for (const [i, n] of [[4, 'fort'], [7, 'chain'], [14, 'snow'], [19, 'farm'], [24, 'finale']]) await shot(o, i, 'liz15-after-' + n); await o.b.close();
 // 3 no pictures at all
 o = await open([[/art\/dog\//, r => r.abort()]]); const B = await o.E(CHECK);
 ok('3 pictures blocked: the game still opens and every piece keeps the drawn look', o.gl && B.painted == 0 && B.drawn == A.painted && B.bad.length == 0, {painted:B.painted, drawn:B.drawn, bad:B.bad});
 ok('3 pictures blocked: none reported as loaded', Object.values(await o.E('WLLiz._dbg.art()')).every(v => !v));
 const play = await o.E(`(()=>{ const D = WLLiz._dbg; D.start(0); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); D.run(.5); const f = D.fire(0, .6); D.run(4); return {fired:!!f, shots:D.S().shots, things:D.S().things.length}; })()`);
 ok('3 pictures blocked: a lizard fires and the level runs', play.fired && play.shots == 1 && !o.errs.some(e => !/art\/dog|ERR_FAILED|Failed to load resource/.test(e)), [play, o.errs.filter(e => !/art\/dog|ERR_FAILED|Failed to load resource/.test(e)).slice(0, 3)]);
 const px = await o.E(`(()=>{ const S = WLLiz._dbg.S(), gl = S.ren.getContext(); S.ren.render(S.scene, S.cam || S.camera); const b = new Uint8Array(4*40*40); gl.readPixels(gl.drawingBufferWidth/2 - 20 | 0, gl.drawingBufferHeight/2 - 20 | 0, 40, 40, gl.RGBA, gl.UNSIGNED_BYTE, b); const set = new Set(); for (let i = 0; i < b.length; i += 4) set.add(b[i] << 16 | b[i + 1] << 8 | b[i + 2]); return set.size; })()`).catch(e => 'err ' + e.message);
 ok('3 pictures blocked: the 3D view really draws (more than one colour in the middle of the screen)', px > 1, px);
 ok('6 the pieces weigh the same with and without pictures', A.mass == B.mass, [A.mass, B.mass]);
 for (const [i, n] of [[4, 'fort'], [7, 'chain'], [14, 'snow'], [19, 'farm'], [24, 'finale']]) await shot(o, i, 'liz15-before-' + n); await o.b.close();
 // 4 one picture missing
 o = await open([[/art\/dog\/brick/, r => r.abort()]]); const C = await o.E(CHECK), art = await o.E('WLLiz._dbg.art()');
 ok('4 brick picture missing: brick falls back to the drawn look with its bands, the other eight are painted', !art.brick && Object.keys(art).filter(k => art[k]).length == 8 && C.drawn == A.mats.brick && C.painted == A.painted - A.mats.brick && C.brickBands > 0, {art, drawn:C.drawn, painted:C.painted, bands:C.brickBands}); await o.b.close();
 // 5 late pictures
 o = await open([[/art\/dog\//, async r => { await new Promise(q => setTimeout(q, 7000)); r.fallback(); }]]);
 const early = await o.E(`(()=>{ const D = WLLiz._dbg; D.start(4); return D.S().things.filter(t => t.kind == 'piece' && t.skinned).length; })()`); await o.p.waitForTimeout(6000);
 const late = await o.E(`(()=>{ const P = WLLiz._dbg.S().things.filter(t => t.kind == 'piece' && t.mat in WLLiz._dbg.artFiles && t.dim); return [P.filter(t => t.skinned && t.mesh.material.map.image.tagName == 'IMG').length, P.length]; })()`);
 ok('5 slow pictures: the level starts drawn (0 painted), and the standing pieces are painted when the pictures arrive', early == 0 && late[0] == late[1] && late[1] > 5, {early, late}); await o.b.close();
})();
