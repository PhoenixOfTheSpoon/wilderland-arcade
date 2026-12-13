// 33c: the Snow Kingdom save (gdata.snowball.sb) that is furthest along is kept across save copies; a copy that is behind never replaces it.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app,world} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 const r = await E(`(async()=>{ const A = ${app}, W = ms => new Promise(r => setTimeout(r, ms)); const sb = (kxp, act, extra) => ({snowball:{sb:{cr:5, up:{}, best:1, bosses:0, ow:{kxp, um:{v:1, s:7, a9:{s:act}}, ...(extra||{})}}}});
   A.cloudUid = 'test-uid'; A.setP({gdata:{...(A.P.gdata||{}), ...sb(700, 7)}, rebirths:60}); await W(100);
   await A.snapSave('test', {...A.P, gdata:{...A.P.gdata, ...sb(960, 9, {met:{pip:1, odile:1}})}, rebirths:40, savedAt:Date.now()}, true); await W(100);
   await A.keepSync('test-uid', true); await W(300); const o = A.P.gdata.snowball.sb.ow; const out = {kxp:o.kxp, act:o.um.a9.s, rb:A.P.rebirths, toast:document.body.innerText.includes('SNOW KINGDOM PROGRESS WAS BROUGHT BACK')};
   // now the other way round: an OLDER Kingdom in a snapshot must not replace the one in use
   await A.snapSave('test2', {...A.P, gdata:{...A.P.gdata, ...sb(300, 3)}, rebirths:90, savedAt:Date.now() + 5}, true); await W(100); await A.keepSync('test-uid', true); await W(300);
   out.kxp2 = A.P.gdata.snowball.sb.ow.kxp; out.act2 = A.P.gdata.snowball.sb.ow.um.a9.s; clearTimeout(A._ksT); A.cloudUid = null; return out; })()`);
 ok('a Kingdom that is further along in an earlier save comes back (act 9 over act 7), Rebirths untouched', r.kxp == 960 && r.act == 9 && r.rb == 60 && r.toast, r);
 ok('a Kingdom that is behind never replaces the one in use', r.kxp2 == 960 && r.act2 == 9, r);
 // the real game: Kingdom experience is saved where the ranking reads it
 await world(); await p.waitForTimeout(1500); const f = await E(`(()=>{ const A = ${app}; const sb = ((A.P.gdata||{}).snowball||{}).sb; return {has:!!(sb && sb.ow), kxp:sb && sb.ow ? typeof sb.ow.kxp : 'none'}; })()`);
 ok('the real Kingdom save has its experience at gdata.snowball.sb.ow.kxp', f.has && f.kxp == 'number', f);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
