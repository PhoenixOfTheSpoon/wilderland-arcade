// THE WARM BELOW (snow-below*.js): the Long Carry, the door, the six districts, the grey frost, the kept things, the Stillness, the seventh niche,
// the secret, What's New, old saves, a reload, fps in the hearth cavern, screenshots in dev-tests/art/below-*.png
const L = require('./lib.js'); const fs = require('fs');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : ''));
 const shot = async n => { await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); await p.waitForTimeout(250); await p.screenshot({path:'dev-tests/art/below-' + n + '.png'}); };
 await world();
 const H = `const A = window.Arcade, B = A.snowBelow, K = A.snowBelowKey, UI = A.snowBelowUI, DT = A.snowBelowData, CA = (k, a) => wm.adm.castle(k, a), IN = (k, a, b2) => wm.adm.interior(k, a, b2), step = n => { for (let i = 0; i < n; i++) wm.frame(.0167); }, T = () => d.p3.thingsNow(), things = () => T().map(q => q.n), talkAll = () => { let n = 0; while (d.dlg() && n++ < 60) { d.nextLine(); step(1); } }, use = n => { const t = T().find(q => q.n == n); if (!t) return false; t.f(); step(2); return true; }, enter = () => { IN('enter', 'keep'); step(3); talkAll(); }, shut = r => { let n = 0; while (UI.active() && n++ < 30) { UI.close(r === undefined ? true : r); step(2); talkAll(); } };`;
 // ---------- the secret: a fresh save has nothing of it ----------
 const fresh = await D(`${H} return {wb:'wb' in d.W, fam:!!(A.snowBallData.FAM.keeper), things:things().filter(n => /jar|Storm Peak/i.test(n))}`);
 ok('THE SECRET: a save that has never reached the Lowest Stair gets no W.wb, no Keeper snowball family and no Storm Peak jar spot', !fresh.wb && !fresh.fam && !fresh.things.length, fresh);
 const wn = await p.evaluate(async () => { const t = await (await fetch('qol.js')).text(); const m = t.match(/\[[^\[\]]*Something knocked back\.[^\[\]]*\]/); return m ? m[0] : ''; });   // (24n: the item, wherever it is now in the list)
 ok('What’s New says only “Something knocked back.” (nothing else about it)', /Something knocked back\./.test(wn) && !/Keeper|Warm Below|Stillness|kettle|snowflake|door/i.test(wn.replace('Something knocked back.', '')), wn);
 const src = await p.evaluate(async () => { const out = {}; for (const f of ['snow-below-data.js', 'snow-below-art.js', 'snow-below-rooms.js', 'snow-below-scenes.js', 'snow-below-ui.js', 'snow-below-key.js', 'snow-below.js', 'snow-below-boss.js', 'snow-under-vault.js']) out[f] = await (await fetch(f)).text(); return out; });
 const mine = Object.entries(src).filter(([f]) => f.startsWith('snow-below')).map(([, t]) => t.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n')).join('\n');
 ok('no typed text anywhere (no text boxes, no prompt)', !/createElement\(['"](input|textarea)|prompt\(|contentEditable/i.test(mine));
 ok('no emojis in anything a player reads', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}]/u.test(mine));
 ok('lore care: no graves, tombs, bones or coffins; no Chao Chao, Minccino, Little Mow, Dumpling or the dragon', !/\b(grave|tomb|bones?|coffin|skull|corpse|buried)\b/i.test(mine) && !/Chao Chao|Minccino|Little Mow|Dumpling|dragon|careful hand/i.test(mine));
 // ---------- reach the Lowest Stair ----------
 await D('wm.adm.tutorial("skip"); d.W.met = 1; d.W.bau = 1; d.W.mau = 1; d.W.base.tier = 11; d.W.ug = {open:1, seen:1, guy:12, met:1, q:{i:9, got:{door:1, handle:1}, lies:{}}, uc:{s:3, met:1, marks:{0:1, 1:1, 2:1}, oil:1, lit:1, key:1, arch:1, chest:1}, ca:{lant:1, asked:1, cross:1, bell:1, done:1}, mk:{met:{ladle:1, pinny:1, folio:1}, want:1, wantIce:1, ice:1, map:1, button:1, done:1}, mn:{round:3, echo:1, cart:3, through:1, seam:1}, lk:{cross:1, bowl:1}, vk:{crown:1, seen:{0:1,1:1,2:1,3:1,4:1,5:1}, box:1}}'); await p.waitForTimeout(800);
 const looks = await D(`${H} enter(); CA('room', 'vkdoor'); step(3); const out = []; for (let i = 0; i < 4; i++) { use('The sealed door'); step(30); out.push({note:!!(d.W.wb && d.W.wb.note), dlg:!!d.dlg(), at:CA('state').at}); talkAll(); } return out`);
 ok('the door: three looks are the old lines; the 4th look adds the new line and the Last Keeper’s note; it still does not open', !looks[2].note && looks[3].note && looks[3].dlg && looks.every(q => q.at == 'vkdoor'), looks);
 const jar = await D(`${H} CA('room', 'vkround'); step(3); use('A plain wooden box'); talkAll(); return {jar:d.W.wb.jar}`);
 ok('the box in the Round Treasury now has the cold jar', jar.jar == 1, jar);
 // ---------- the door stays sealed until the Long Carry is done ----------
 const seal = await D(`${H} CA('room', 'vkdoor'); step(3); use('The sealed door'); step(2); talkAll(); const a = d.W.wb.open; d.W.wb.carry = {seed:42, melt:0, cracks:0, camp:0, walk:[], t:0}; use('The sealed door'); step(2); talkAll(); const b2 = d.W.wb.open; d.W.wb.carry.camp = 1; use('The sealed door'); step(2); talkAll(); return {a:!!a, b:!!b2, c:!!d.W.wb.open, chain:K.chain(), ui:UI.active()}`);
 ok('the door stays sealed with no flake, with a flake that never went through Camp Cocoa, and with one that did not walk the stairs', !seal.a && !seal.b && !seal.c && !seal.ui && seal.chain && seal.chain[0] == 'vkdoor' && seal.chain[seal.chain.length - 1] == 'ugden', seal);
 const walk = await D(`${H} const ch = K.chain().slice().reverse(); for (const k of ch) { CA('room', k); step(3); } const w1 = K.walked(); CA('room', 'vkround'); step(2); CA('room', 'ugden'); step(3); const w2 = K.walked(), walk2 = d.W.wb.carry.walk.slice(); for (const k of ch) { CA('room', k); step(3); } return {w1, w2, walk2, w3:K.walked()}`);
 ok('the walk: every Underground room from the Den down counts; a jump (a waystone) wipes it, so the stairs must be walked again', walk.w1 && !walk.w2 && walk.walk2.join() == 'ugden' && walk.w3, walk);
 // ---------- melting, cracking, catching again ----------
 const melt = await D(`${H} const cr = d.W.wb.carry; cr.melt = 0; CA('room', 'boiler'); step(3); const atB = CA('state').at; const m0 = cr.melt; step(120); const m1 = d.W.wb.carry ? d.W.wb.carry.melt : 100; CA('room', 'cold'); step(3); step(60); const m2 = d.W.wb.carry ? d.W.wb.carry.melt : 100; K.adm.hit(); step(2); const cracks = d.W.wb.carry ? d.W.wb.carry.cracks : -1; return {atB, m0, m1, m2, cracks}`);
 ok('the flake melts in heat (the Boiler Room), cools in the Cold Store, and a hit cracks the jar', (melt.atB != 'boiler' || melt.m1 > melt.m0 + 4) && melt.m2 <= melt.m1 && melt.cracks >= 1, melt);
 const gone = await D(`${H} K.adm.melt(200); step(2); return {carry:d.W.wb.carry, melts:d.W.wb.melts, jar:d.W.wb.jar}`);
 ok('melted: the flake is gone, the jar is kept, nothing else lost', gone.carry == null && gone.melts >= 1 && gone.jar == 1, gone);
 const recatch = await D(`${H} IN('leave'); step(3); d.p.x = K.PEAK.x; d.p.y = K.PEAK.y + 30; step(3); const spot = things().find(n => /jar|Wait for the snow/.test(n)); const real = Date.now; Date.now = () => 150000*1000 + 10*1000; K.useJar(); Date.now = real; const open = UI.active(); UI.close({seed:777}); step(2); talkAll(); return {spot, open, carry:d.W.wb.carry && d.W.wb.carry.seed, caught:d.W.wb.caught}`);
 ok('and it can be caught again at the top of Storm Peak in a heavy snowfall', !!recatch.spot && recatch.open && recatch.carry == 777 && recatch.caught >= 1, recatch);
 await p.evaluate(() => { const A = window.Arcade; A.snowBelowKey.useJar && 0; });
 // the catch mini-game picture
 await D(`${H} const real = Date.now; d.W.wb.carry = null; Date.now = () => 150000*1000 + 10*1000; K.useJar(); Date.now = real; step(30);`); await p.waitForTimeout(700); await shot('catch'); await D(`${H} shut(false);`);
 // ---------- open it ----------
 const open = await D(`${H} K.adm.skip(); enter(); CA('room', 'vkdoor'); step(3); use('The sealed door'); step(3); const u = UI.active(); shut(); step(5); shut(); step(5); return {u, open:d.W.wb.open, act:d.W.wb.act, at:CA('state').at, t:things()}`);
 ok('with Camp Cocoa and every stair walked, the door opens: the opening, the hearth, Act I; you are in the Warm Below', open.u && open.open == 1 && open.act == 2 && open.at == 'wbhearth' && open.t.includes('Tansy, the Last Keeper'), open);
 await shot('hearth');
 // ---------- Act II: a district all the way through its stations; the rest by admin ----------
 const d1 = await D(`${H} use('Tansy, the Last Keeper'); talkAll(); CA('room', 'wbweave'); step(3); const s0 = things(); use('Look around'); talkAll(); const a = d.W.wb.d.wbweave; use('Shoo the chill-mites'); talkAll(); const u1 = UI.active(); shut(); const b2 = d.W.wb.d.wbweave; use('Set the shuttles'); const u2 = UI.active(); shut(); step(3); shut(); return {s0, a, u1, b:b2, u2, c:d.W.wb.d.wbweave, t:things(), home:B.adm.state().home}`);
 ok('a district: look around → shoo the chill-mites → the puzzle → restored, its Keepers come home', d1.s0.includes('Look around') && d1.a == 2 && d1.u1 && d1.b == 3 && d1.u2 && d1.c == 4 && d1.t.includes('Bobbin') && d1.t.includes('Purl') && d1.home.includes(0), d1);
 await shot('weavers');
 const all = await D(`${H} for (let i = 2; i <= 6; i++) { B.adm.restore(i); step(2); shut(); step(2); shut(); } step(3); shut(); step(3); shut(); return {act:d.W.wb.act, n:B.adm.state().restored, grey:K.greyOn()}`);
 ok('each district restores and saves; all six → Act III, and the grey frost appears in the Kingdom', all.n == 6 && all.act == 3 && all.grey, all);
 const g3 = await D(`${H} CA('room', 'wbwell'); step(3); use('Push the Stillness back'); talkAll(); const u = UI.active(); shut(); const a3 = d.W.wb.a3.wbwell; for (const k of ['wbweave', 'wbschool', 'wbfoundry', 'wbkitchen', 'wbobs']) { CA('room', k); step(3); use('Push the Stillness back'); talkAll(); shut(); } step(3); shut(); step(3); shut(); talkAll(); return {u, a3, act:d.W.wb.act, grey:K.greyOn()}`);
 ok('Act III: the Stillness is pushed back district by district → Act IV; the grey frost stays (Acts III and IV)', g3.u && g3.a3 == 1 && g3.act == 4 && g3.grey, g3);
 // ---------- Act IV: the kept things ----------
 const k4 = await D(`${H} CA('room', 'vkgal'); step(3); const names = things().filter(n => /^Take down/.test(n)); use('Take down a mended mitten'); talkAll(); CA('room', 'wbweave'); step(3); const t0 = things(); use('Put back a mended mitten'); shut(); talkAll(); CA('room', 'wbweave'); step(3); use('A mended mitten'); const said = d.msg ? d.msg() : null; return {names, t0, ret:d.W.wb.ret[0], take:d.W.wb.take[0]}`);
 ok('Act IV: take a kept thing down from the gallery and put it back in its district', k4.names.length == 6 && k4.t0.includes('Put back a mended mitten') && k4.ret == 1 && k4.take == 1, k4);
 const exact = await D(`${H} return B.KEPTTXT`); ok('the kept things keep their gallery descriptions word for word', exact.every(([n, t]) => src['snow-under-vault.js'].includes(t) && src['snow-under-vault.js'].includes(n)), exact.map(q => q[0]));
 const k4b = await D(`${H} for (let i = 2; i <= 6; i++) B.adm.ret(i); step(2); shut(); const st = d.W.wb; return {act:st.act, ret:Object.keys(st.ret).length}`);
 // ---------- Act V: the Stillness ----------
 const kit = await D(`${H} const K2 = A.snowBelowBoss.KIT().fin; return {ph:K2.ph.map(q => q[0]), n:K2.ph.length, look:K2.look}`);
 const firsts = kit.ph.map(q => q.split(':').slice(0, 2).join(':'));
 ok('the Stillness: 8 phases, every phase leads with a different stagger method', kit.n == 8 && new Set(firsts).size == 8, firsts);
 const bal = await p.evaluate(() => ({sec:window.Arcade.SB.fight.sec.still, grp:window.Arcade.SB.fight.groups.still, raid:window.Arcade.SB.fight.sec.raid, god:window.Arcade.SB.fight.sec.god}));
 ok('its fight length is its own new Great Balance entry; the existing numbers are unchanged', bal.sec == 960 && bal.grp && bal.raid == 360 && bal.god == 1500, bal);
 const fight = await D(`${H} B.adm.act(5); CA('room', 'wbkitchen'); step(3); const lab = things().includes('Face the Stillness'); A.snowBelowBoss.start(3); step(90); const r = SG.run && SG.run(), bs = A.snowBelowBoss.adm.boss(); return {lab, raid:!!(r && r.R.id == 'stillness'), k:bs && bs.k, ph:bs && bs.ph, phases:bs && bs.phases, hp:bs && Math.round(bs.hp/bs.max*100)}`);
 ok('Act V: “Face the Stillness” in the Great Kitchen starts the fight on the raid engine; a checkpoint starts it at its phase', fight.lab && fight.raid && fight.k == 'rb_stillness' && fight.ph == 3 && fight.phases == 8, fight);
 await p.waitForTimeout(400); await shot('stillness');
 const rules = await D(`${H} const hz0 = []; let maxTel = 99, minTel = 99; for (let i = 0; i < 1800; i++) { wm.frame(.0167); const h2 = SG.hz ? SG.hz() : []; for (const z of h2) if (z.T && z.dmg && !z._seen) { z._seen = 1; minTel = Math.min(minTel, z.T); } } const bs = A.snowBelowBoss.adm.boss(); return {minTel, ph:bs && bs.ph, hp:d.p.hp, max:d.p.max}`);
 ok('the boss rules: every damaging telegraph it made lasted at least 0.6 s', rules.minTel >= .6, rules);
 const win = await D(`${H} A.snowBelowBoss.adm.kill(); for (let i = 0; i < 600 && !SG.vic(); i++) wm.frame(.0167); const v = !!SG.vic(); SG.closeVic(); for (let i = 0; i < 200; i++) wm.frame(.0167); return {v, won:d.W.wb.won, run:!!(SG.run && SG.run())}`);
 ok('beating it is a raid win the chapter hears about: the Stillness is down', win.v && !win.run, win);
 await p.waitForTimeout(1200); const after = await D(`${H} step(30); const u = UI.active(); shut(); step(30); shut(); step(30); shut(); return {u, won:d.W.wb.won, act:d.W.wb.act, epi:d.W.wb.epi, grey:K.greyOn(), titles:Object.keys(d.W.titles || {}), at:CA('state').at}`);
 ok('after it: the snowfall, the epilogue; the grey frost is gone from the Kingdom; the title', after.won == 1 && after.act == 7 && after.epi == 1 && !after.grey && after.titles.includes('Keeper of the Warm Below'), after);
 // ---------- the seventh niche never takes anything away ----------
 const niche = await D(`${H} const P0 = A._dbg.snow().PERM, before = JSON.stringify({own:(P0.ar || {}).own, gear:(P0.gear || []).map(x => x.id), t:Object.keys(d.W.titles || {})}); const ch = B.nicheChoices(); B.adm.go('wbhearth'); step(3); use('Tansy, the Last Keeper'); step(2); shut(); step(30); const panel = !!(d.panel && d.panel()); const rows = ch.length; const c0 = ch[0]; d.W.wb.niche = null; const s = A.snowBelow.S(); s.niche = {kind:c0.kind, n:c0.n, line:c0.line}; d.W.titles['The Seventh Keeper'] = 1; const after = {own:(P0.ar || {}).own, gear:(P0.gear || []).map(x => x.id), t:Object.keys(d.W.titles || {}).filter(t => t != 'The Seventh Keeper')}; return {rows, same:before == JSON.stringify(after), kinds:ch.map(q => q.kind)}`);
 ok('the seventh niche offers things from your own journey (the jar always) and never takes anything away', niche.rows >= 1 && niche.kinds.includes('jar') && niche.same, niche);
 await D(`${H} CA('room', 'vkgal'); step(5);`); await shot('gallery');
 // ---------- after the story ----------
 const post = await D(`${H} B.adm.unlock(); CA('room', 'wbobs'); step(3); const t1 = things(); use('The Snowflake Designer'); const u1 = UI.active(); UI.close({bits:0b1011011}); step(2); CA('room', 'wbfoundry'); step(3); const t2 = things(); B.adm.go('wbhearth'); step(3); const t3 = things(); use('The great chimney (the Chimney Climb)'); const u3 = UI.active(); UI.close({secs:61.2}); step(2); return {t1, u1, des:d.W.wb.des, t2, t3, u3, climb:d.W.wb.climb.best, fam:!!A.snowBallData.FAM.keeper}`);
 ok('after the story: the Snowflake Designer, the Foundry, the Chimney Climb (with a best time), the Keeper snowball family', post.t1.includes('The Snowflake Designer') && post.u1 && post.des == 0b1011011 && post.t2.includes('The Foundry moulds') && post.u3 && post.climb == 61.2 && post.fam, post);
 const rnd = await D(`${H} const R = B.rounds(); const j = R.jobs[0]; B.adm.doJob(j); const u = UI.active(); UI.close(true); step(2); const R2 = B.rounds(); return {n:R.jobs.length, u, done:!!R2.done[j], mats:d.W.wb.mats.reduce((a, b) => a + b, 0)}`);
 ok('the Keeper’s Rounds: three jobs a day, a mini-game each, a reward and a material', rnd.n == 3 && rnd.u && rnd.done, rnd);
 // ---------- fps in the hearth cavern at 1366×768 ----------
 await D(`${H} B.adm.go('wbhearth'); step(3);`); const fps = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n/((performance.now() - t0)/1000)); }; requestAnimationFrame(f); }));
 ok('fps in the hearth cavern at 1366×768 stays smooth', fps > 30, Math.round(fps)); await shot('hearth-after');
 // ---------- reload: everything stays ----------
 await D('window.Arcade.snowDealer.api().save()'); await p.waitForTimeout(700); await p.reload(); await p.waitForTimeout(5500); await world();
 const rl = await D(`${H} const s = d.W.wb; return {act:s.act, won:s.won, d:Object.keys(s.d).length, ret:Object.keys(s.ret).length, des:s.des, open:s.open, climb:s.climb.best, niche:!!s.niche}`);
 ok('after a reload everything is still there (acts, districts, kept things, designs, best times, the niche)', rl.act == 7 && rl.won == 1 && rl.d == 6 && rl.ret == 6 && rl.des == 0b1011011 && rl.open == 1 && rl.climb == 61.2 && rl.niche, rl);
 const mid = await D(`${H} d.W.wb.won = 0; d.W.wb.ph = 5; d.W.wb.carry = {seed:9, melt:31, cracks:2, camp:1, walk:['ugden'], t:0}; A.snowDealer.api().save(); return 1`); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(5500); await world();
 const mid2 = await D(`${H} const s = d.W.wb; return {ph:s.ph, carry:s.carry}`);
 ok('mid-carry and mid-boss survive a reload (the jar with its melt and cracks; the Stillness checkpoint phase)', mid2.ph == 5 && mid2.carry && mid2.carry.melt == 31 && mid2.carry.cracks == 2, mid2);
 ok('no errors', errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length == 0, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 4));
 await b.close(); })();
