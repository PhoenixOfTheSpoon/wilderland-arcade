// 32l: during an Admin shutdown only the signed-in owner account gets in: admin mode / the admin code / the old on-device pass do not.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 ok('open arcade: everyone passes', await E(app + '.downPassOK()'));
 const r = await E(`(async()=>{ const A = ${app}, until = Date.now() + 600000, W = ms => new Promise(r => setTimeout(r, ms)), out = {}; A.setState({downUntil:until, downMsg:'test'}); await W(100); out.player = A.downPassOK();
   localStorage.setItem('wl-down-owner', String(until)); A.setState({admin:true, downPass:until}); await W(100); out.adminMode = A.downPassOK();
   const cu = A.cloudUid, cm = A.cloudMeta; A.cloudUid = 'x'; A.cloudMeta = {email:'helper@wilderland.academy'}; out.staffAcct = A.downPassOK(); A.cloudMeta = {email:'Jonah@wilderland.academy'}; out.owner = A.downPassOK(); A.cloudUid = cu; A.cloudMeta = cm;
   A.forceUpdate(); await W(200); out.screen = !!document.querySelector('[role=alert]'); localStorage.removeItem('wl-down-owner'); A.setState({downUntil:0, admin:false, downPass:0}); return out; })()`);
 ok('shut down: a player is out', r.player === false, r); ok('admin mode with the admin code and the old device pass is out too', r.adminMode === false, r); ok('a signed-in staff account is out', r.staffAcct === false, r); ok('the signed-in owner account gets in', r.owner === true, r); ok('the closed screen shows for the admin-mode visitor', r.screen, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();
