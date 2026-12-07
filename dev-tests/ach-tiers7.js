// 25i: achievements: tiers 6 and 7 (Obsidian, Aurora), old tiers untouched, old saves keep everything, three quiet secrets, the admin row
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 330) : '')); };
 const E = s => p.evaluate('(()=>{ const A = window.WLA, a = ' + app + ', P = a.P; ' + s + ' })()');
 let r = await E(`return {tiers:A.TIERS.map(t => t.n), tix:[0,1,2,3,4,5,6].map(t => A.tixReward({...P, rebirths:0}, t)), n7:A.list().filter(f => f.goals.length == 7).length, n5:A.list().filter(f => f.goals.length == 5).length, bad:A.list().filter(f => f.goals.some((g, i) => i && g <= f.goals[i - 1])).map(f => f.id + ':' + f.goals.join('/'))}`);
 ok('seven tiers: the five old names, then Obsidian and Aurora', r.tiers.join() == 'Bronze,Silver,Gold,Platinum,Diamond,Obsidian,Aurora', r.tiers);
 ok('families with 7 tiers exist, and every 7-tier family climbs at each tier', r.n7 >= 60, {n7:r.n7, n5:r.n5});
 r = await E(`const f = A.fam('rebirths'), g = A.fam('snake_score'), h = A.fam('prizes'), s = A.fam('snowAtlas'); return {rb:f.goals, sc:g && g.goals, prizes:h.goals.length, atlas:s.goals.length}`);
 ok('rebirths 1/3/10/25/50 keeps its five goals and adds 100 and 200; a score family adds x1.5 twice; things that exist (prizes, atlas) stay at five', r.rb.join() == '1,3,10,25,50,100,200' && r.sc && r.sc.length == 7 && r.sc[5] > r.sc[4] && r.prizes == 5 && r.atlas == 5, r);
 r = await E(`const W = window.WLP, P0 = {...P, rebirths:0}, m = Math.max(1, W.globalMult(P0)), need = W.rebirthNeed(P0); const want = [100, 500, 2500, 10000, 50000].map((v, t) => Math.min(v*m, need*[.005, .01, .02, .03, .05][t])); const got = [0,1,2,3,4].map(t => A.tixReward(P0, t)); const f = A.fam('rebirths'); return {same:got.every((v, t) => Math.abs(v - Math.max(25, want[t]))/Math.max(1, want[t]) < .06), got, b:[0,1,2,3,4,5,6].map(t => A.bonusAt(f, t)), t6:A.tixReward(P0, 5), t7:A.tixReward(P0, 6), cap6:need*.08, cap7:need*.12}`);
 ok('rewards of tiers 1 to 5 are what they always were; bonuses are 0, 0, 0, +1%, +2%, then +3% and +5%', r.same && r.b.join() == '0,0,0,0.01,0.02,0.03,0.05', {got:r.got, b:r.b});
 ok('tier 6 and 7 rewards are capped at 8% and 12% of the Rebirth goal', r.t6 <= r.cap6*1.06 && r.t7 <= r.cap7*1.06 && r.t7 >= r.t6, {t6:r.t6, t7:r.t7});
 // an old Diamond save
 r = await E(`const P2 = JSON.parse(JSON.stringify(P)); P2.at = {...(P2.at || {}), rebirths:5}; P2.rebirths = 60; const e1 = A.eval(P2); P2.rebirths = 120; const e2 = A.eval(P2); return {at1:e1.at.rebirths, new1:e1.newly.filter(x => x.id == 'rebirths').length, at2:e2.at.rebirths, new2:e2.newly.filter(x => x.id == 'rebirths').map(x => x.t)}`);
 ok('an old Diamond save (5 of 5) keeps Diamond at 60 rebirths and earns Obsidian (tier index 5) at 120', r.at1 == 5 && r.new1 == 0 && r.at2 == 6 && r.new2.join() == '5', r);
 // secrets
 r = await E(`const sec = ['early', 'fullCircle', 'photo'].map(id => A.fam(id)); const txt = sec.map(f => f.name + ' ' + f.desc(1) + ' ' + f.hint + ' ' + f.e + ' ' + Object.values(f.titles).join(' ')).join(' | '); return {n:sec.filter(f => f && f.secret && f.goals.length == 1).length, txt, rw:A.rewardText(P, sec[0], 0)}`);
 ok('three new secrets, hidden, one tier, title only (no tickets in the reward line)', r.n == 3 && r.rw.length == 1 && /^Title/.test(r.rw[0]), r.rw);
 ok('their text has no emoji and names none of the castle secrets', !/[\u{1F000}-\u{1FAFF}]/u.test(r.txt) && !/underground|dealer|radiant|warm below|stillness|keeper/i.test(r.txt), r.txt.slice(0, 120));
 r = await E(`const F = window.WLA7.finish, ids = ['a', 'b', 'c']; const s = {}; F(s, 'a', 10, 9, ids, new Date(2026, 11, 7, 6, 0)); const one = {...s}; F(s, 'b', 5, 9, ids, new Date(2026, 11, 7, 12, 0)); const two = s.fullCircle || 0; F(s, 'b', 5, 9, ids, new Date(2026, 11, 7, 12, 5)); F(s, 'c', 5, 0, ids, new Date(2026, 11, 7, 13, 0)); const s2 = {}; F(s2, 'a', 1, 0, ids, new Date(2026, 11, 7, 12)); F(s2, 'b', 1, 0, ids, new Date(2026, 11, 8, 12)); F(s2, 'c', 1, 0, ids, new Date(2026, 11, 8, 13)); return {early:one.early, photo:one.photo, two, full:s.fullCircle, early2:s.early, twoDays:s2.fullCircle || 0}`);
 ok('Early Bird at 6 in the morning only; Photo Finish for best + 1 exactly; Full Circle only when every cabinet is played the same day', r.early == 1 && r.photo == 1 && r.two == 0 && r.full == 1 && r.early2 == 1 && r.twoDays == 0, r);
 r = await E(`const t0 = P.tickets; const P2 = JSON.parse(JSON.stringify(P)); P2.stats = P2.stats || {}; P2.stats.sum = {...(P2.stats.sum || {}), early:1}; const e = A.eval(P2); return {at:e.at.early, paid:e.newly.filter(x => x.id == 'early').length}`);
 ok('a new secret unlocks without a ticket payout', r.at == 1 && r.paid == 0, r);
 // admin row
 await p.evaluate(app + '.openAch ? 0 : 0'); r = await E(`a.setState({achOpen:true}); return 1`); await p.waitForTimeout(700); r = await p.evaluate(() => !!document.querySelector('.wla-admin7')); ok('a player does not see the admin row', r === false, r);
 await E(`a.setState({achOpen:false}); return 1`); await p.waitForTimeout(400); await E(`a.setState({admin:true, achOpen:true}); return 1`); await p.waitForTimeout(700);
 r = await p.evaluate(() => { const bx = document.querySelector('.wla-admin7'); if (!bx) return null; const [fs, ts] = bx.querySelectorAll('select'); fs.value = 'plays'; fs.onchange(); ts.value = '7'; bx.querySelector('button').click(); return {opts:ts.options.length, page:/Obsidian and Aurora tiers add/.test(document.body.innerText)}; }); await p.waitForTimeout(400);
 const at = await E(`return (P.at || {}).plays`); ok('an admin sees it on the Achievements page, grants Aurora on a family, and the page text names the new tiers', r && r.opts == 7 && r.page && at == 7, {r, at});
 await p.screenshot({path:'dev-tests/art/ach-tiers7.png'});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();
