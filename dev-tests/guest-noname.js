// 37b (Jonah Dec 18): "make it so you can't create a username in guest account". A guest who opens the name form gets a message instead; a member still can.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3500); for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await W(120); } await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E(`(()=>{ const a = ${app}; return {account:a.state.account || null}; })()`); console.log('account at start:', r.account);
 await E(`${app}.setState({account:null, uOpen:true})`); await W(400);
 r = await E(`({form:!!document.querySelector('#wl-uname'), open:${app}.state.uOpen, text:document.body.innerText.includes('Guests cannot make a username')})`);
 ok('a guest gets no username form, and a message says why', !r.form && !r.open && r.text, r);
 await E(`${app}.setState({account:'tester', uOpen:true})`); await W(400);
 r = await E(`({form:!!document.querySelector('#wl-uname')})`); ok('a member still gets the username form', r.form, r);
 await E(`${app}.setState({uVal:'G.O.A.T'})`); await W(300);
 r = await E(`[...document.querySelectorAll('#wl-uname ~ div div')].filter(d => d.children.length >= 1 && /characters|No |Not |Friendly/.test(d.textContent)).map(d => [d.textContent.trim(), getComputedStyle(d).color])`);
 ok('G.O.A.T passes every name rule (37b: dots and other symbols are fine)', r.length >= 5 && r.every(q => q[1] == 'rgb(1, 86, 64)'), r);
 await E(`${app}.setState({uVal:'a/b'})`); await W(300);
 r = await E(`[...document.querySelectorAll('#wl-uname ~ div div')].filter(d => /No [/]/.test(d.textContent)).map(d => getComputedStyle(d).color)`);
 ok('a slash is still refused', r.length && r[0] != 'rgb(1, 86, 64)', r);
 await E(`${app}.setState({uOpen:false})`);
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();
