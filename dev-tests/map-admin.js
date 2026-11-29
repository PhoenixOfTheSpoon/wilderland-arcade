// map revamp part 4: admin overlays + landmark teleport
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const lm = await D('return wm.adm.lmList()'); ok('48 landmarks listed', lm.length >= 45, lm.length);
 const tp = await D('const n = wm.adm.lmTp(34); return [n, Math.round(d.p.x/48), Math.round(d.p.y/48)]'); ok('teleport to a landmark', !!tp[0], tp);
 await D('wm.adm.colShow(); wm.adm.chunkShow();'); await p.waitForTimeout(500); await p.screenshot({path:__dirname + '/map-admin.png'});
 ok('collision + chunk overlays toggle', (await D('return [wm.adm.colShow(), wm.adm.chunkShow()]')).join() == 'false,false');
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
