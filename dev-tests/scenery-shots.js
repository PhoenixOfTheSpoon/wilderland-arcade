// screenshots of every region after the map revamp
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; });
 for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const spots = (process.argv[2] || 'ravenwatch:215:110,pinecrest:30:190,ember:185:195,tundra:240:240,mirrormere:105:168,forest:16:62,meadow:40:100,northwatch:215:40,marsh:35:250,quarry:105:250').split(',');
 for (const s of spots) { const [n, x, y] = s.split(':'); await D(`d.p.x = ${x}*48; d.p.y = ${y}*48; d.foes().length = 0;`); await p.waitForTimeout(500); await D('d.foes().length = 0;'); await p.screenshot({path:__dirname + '/scn-' + n + '.png'}); }
 const fps = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise(r => { const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); return n/2; });
 console.log('fps', fps, errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();
