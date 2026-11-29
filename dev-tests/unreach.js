// unreachable map spots are filled in on the map; the rest stays to explore
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); const r = await D('const M = window.Arcade._snowMap().M; return [d.W.unreach | 0, M[92*280 + 44], (d.W.fog || "").length]');
 ok('sealed-off spots are filled in, but not the whole map', r[0] > 20 && r[0] < 6000, r);
 await D('wm.adm.mapReveal ? 0 : 0; d.p3.openMap && d.p3.openMap();'); await p.waitForTimeout(500); await p.screenshot({path:__dirname + '/unreach-map.png'});
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
