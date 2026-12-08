// 26b: Calendar: your own events (add, shows on the calendar, saved in the account, survives a reload, delete); Secrets Cash out; Deep Mines ore^0.75
const L = require('./lib.js'), fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.setState({calOpen:true})'); await p.waitForTimeout(1800);
 let r = await p.evaluate(() => ({card:!!document.querySelector('.wlc-mine'), btn:[...document.querySelectorAll('.wlc-mine button')].map(x => x.textContent)})); ok('the Calendar has a MY EVENTS card with an add button', r.card && r.btn.includes('+ Add my own event'), r);
 await p.evaluate(() => [...document.querySelectorAll('.wlc-mine button')].find(x => /Add my own/.test(x.textContent)).click()); await p.waitForTimeout(200);
 const day = await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
 await p.fill('.wlc-mine-title', 'Piano practice with a very long name that goes on and on and on and on and on'); await p.fill('.wlc-mine-date', day); await p.fill('.wlc-mine-time', '16:30'); await p.selectOption('.wlc-mine-rep', 'weekly'); await p.evaluate(() => document.querySelector('.wlc-mine-save').click()); await p.waitForTimeout(400);
 r = await p.evaluate(app + '.P.gdata.cal'); ok('Save: the event is in the account, the title cut to 60 letters, with its time and repeat', r && r.length == 1 && r[0].title.length == 60 && r[0].time == '16:30' && r[0].rep == 'weekly' && r[0].start == day, r && r[0]);
 r = await p.evaluate(() => ({text:/Piano practice/.test(document.querySelector('.wlc').innerText), n:(document.querySelector('.wlc').innerText.match(/Piano practice/g) || []).length, occ:window.WLCalMine.events()[0].category})); ok('it shows on the calendar itself (more than once: it repeats every week) as a "My events" entry', r.text && r.n >= 3 && r.occ == 'mine', r);
 await p.screenshot({path:'dev-tests/art/calendar-mine.png'});
 await p.reload(); await p.waitForTimeout(4000); await p.evaluate(() => localStorage.removeItem('wl-cal-mine')); await p.evaluate(app + '.setState({calOpen:true})'); await p.waitForTimeout(1800);
 r = await p.evaluate(() => /Piano practice/.test(document.querySelector('.wlc').innerText)); ok('after a reload, and with this browser\'s own copy gone, it comes back from the account', r === true, r);
 await p.evaluate(() => [...document.querySelectorAll('.wlc-mine button')].find(x => x.textContent == 'Delete').click()); await p.waitForTimeout(200); const still = await p.evaluate(app + '.P.gdata.cal.length'); await p.evaluate(() => [...document.querySelectorAll('.wlc-mine button')].find(x => /Tap again/.test(x.textContent)).click()); await p.waitForTimeout(300);
 r = await p.evaluate(app + '.P.gdata.cal.length'); ok('Delete asks for a second tap, then the event is gone', still == 1 && r == 0, {still, r});
 await p.evaluate(app + '.setState({calOpen:false})'); await p.waitForTimeout(300);
 // Secrets cash out
 await p.evaluate(app + '.open("secrets")'); await p.waitForTimeout(1500); await p.evaluate(() => window.Arcade._secrets.solve(window.Arcade._secrets.SCENES[0].id)); for (let i = 0; i < 10; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(40); } await p.waitForTimeout(500);
 r = await p.evaluate(() => [...document.querySelectorAll('button')].map(x => x.textContent).filter(t => /^Cash out/.test(t))); const pl0 = await p.evaluate(app + '.P.played.secrets || 0'), tx0 = await p.evaluate(app + '.P.tickets');
 ok('Secrets shows a Cash out button', r.length >= 1, r);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /^Cash out/.test(x.textContent)).click()); await p.waitForTimeout(600);
 r = await p.evaluate(app + '.P'); ok('Cash out: one more finished game, tickets paid, and the story progress is kept (Secrets opens again where you were)', (r.played.secrets || 0) == pl0 + 1 && r.tickets > tx0 && Object.keys(r.secrets.solved).length == 1 && (await p.evaluate(() => Object.keys(window.Arcade._secrets.get().solved).length)) == 1, {plays:r.played.secrets, tix:r.tickets - tx0, solved:Object.keys(r.secrets.solved).length});
 const src = fs.readFileSync('games-idle.js', 'utf8'); ok('Deep Mines: ore is worth ore^0.75 / 3 (10,000 ore = 333, was 33)', /const tixFor = ore => Math\.floor\(Math\.pow\(Math\.max\(0, fin\(ore\)\), \.75\)\/3\);/.test(src) && Math.floor(Math.pow(10000, .75)/3) == 333);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();
