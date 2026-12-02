// Wilderland Arcade · Snow Kingdom · THE WARM BELOW (snow-below.js) — A.snowBelow · specs/warm-below.md
// The chapter behind the sealed door at the bottom of the Underground. It plugs in with NO edits to the other chats' files: it wraps
// A.snowUnderVault.place (which snow-castle-inside.js already calls for the last layer) to add its rooms after the Lowest Stair, and wraps a few
// stations there (the door, the box, the gallery). Files: snow-below-data.js (all the words), -art, -rooms, -scenes, -ui (overlays and mini-games),
// -key (the Long Carry and the world side), -boss (the Stillness). Load order: data, art, rooms, scenes, ui, key, this, boss.
// Save: W.wb (inside the Snowball save) = {v, note, jar, carry, open, act, d:{room:0|2|3|4}, a3:{room:1}, take:{i}, ret:{i}, won, wins, best, ph, epi,
//   niche:{kind, n, line}, dealerSaid, des, desN, mats:[4], own:{id}, rec:{i}, buff:{k, until}, rounds:{day, jobs, done}, climb:{best, paid},
//   drw:{i}, thim:{i}, house:{own, on}, wear:{apron, trail}, rmPaid, greyF (admin)}. It only ever adds to the save. Old saves load untouched.
// Acts: 0 sealed · 1 the door opened · 2 Act II (the districts, one by one) · 3 Act III (the Stillness creeps: grey frost in the Kingdom) · 4 Act IV
// (the kept things) · 5 Act V (face it in the Great Kitchen) · 6 won (snow everywhere) · 7 epilogue watched (then the seventh niche).
// SECRET: nothing here is mentioned anywhere a player can see before reaching the Lowest Stair. What's New says only "Something knocked back."
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const D = () => A.snowBelowData, ART = () => A.snowBelowArt, RM = () => A.snowBelowRooms, UI = () => A.snowBelowUI, KEY = () => A.snowBelowKey, SCN = () => A.snowBelowScenes;
const C = () => A.snowDealer && A.snowDealer.api && A.snowDealer.api();
// the six kept things, word for word as they are in the Long Gallery (snow-under-vault.js); dev-tests/warm-below.js checks they still match
const KEPTTXT = [['A mended mitten', 'A child’s mitten, red, darned at the thumb in blue wool by somebody who was not good at darning and did it anyway.'],
  ['A cracked cup', 'A plain cup with a crack down one side, glued, and glued again. There is a ring in the bottom where the last of something was left to dry.'],
  ['A drawing of a cat', 'A drawing on a square of bark, done by a small hand: a cat, round, with a great many whiskers. There is no name on it. There was never any need.'],
  ['A snowball', 'One snowball on a stone dish, perfectly round. It has not melted. There is a thumbprint in it, and that has not melted either.'],
  ['A wooden spoon', 'A wooden spoon, worn so thin on one side that you can see lamplight through it. Somebody stirred a great deal of something for a great many people.'],
  ['A pair of spectacles', 'A pair of spectacles with one lens. The other side has been mended with a little window of clear ice. It has not melted either.']];
const S = force => { const s = KEY().S(force); if (!s) return null; s.d = s.d || {}; s.a3 = s.a3 || {}; s.take = s.take || {}; s.ret = s.ret || {}; s.drw = s.drw || {}; s.thim = s.thim || {}; s.rec = s.rec || {}; s.own = s.own || {}; s.mats = s.mats || [0, 0, 0, 0]; s.house = s.house || {own:{}, on:{}}; s.wear = s.wear || {}; s.climb = s.climb || {}; s.act = s.act | 0; return s; };
const save = () => { const c = C(); if (c) c.save(); };
const say = (t, n) => C().say(t, n || 5);
const talk = (L, done) => C().talk(L, done);
const pay = o => { const c = C(), out = []; if (o.frost) { c.money.add('frost', o.frost); out.push(A.fmt ? A.fmt(o.frost) + ' Frost Crystals' : o.frost + ' Frost Crystals'); } if (o.flakes) { c.money.add('flakes', o.flakes); out.push((A.fmt ? A.fmt(o.flakes) : o.flakes) + ' snowflakes'); } if (o.chips) { c.W.ug = c.W.ug || {}; c.W.ug.chips = (c.W.ug.chips | 0) + o.chips; out.push(o.chips + ' Shady Chips'); } return out.join(' + '); };
const title = n => { const W = C().W; W.titles = W.titles || {}; W.titles[n] = 1; };
const DI = k => D().DIST.findIndex(q => q.k == k);
const restored = k => (S().d[k] | 0) >= 4, restoredN = () => D().DIST.filter(q => restored(q.k)).length;
const today = () => new Date().toDateString();
const buffOn = k => KEY().buff(k);
let P = null, MINE = {};
// ---------- who is home (drawn around the hearth) ----------
const homeList = () => { const s = S(), L = []; D().DIST.forEach(q => { if (restored(q.k)) L.push(...q.ks); }); if (s.won) for (let i = 0; i < 8; i++) if (!L.includes(i)) L.push(i); return L; };
const hearthState = () => { const s = S(); return {restored:restoredN(), won:!!s.won, grey:s.act >= 3 && !s.won, home:homeList(), tansy:s.act >= 7 ? 'sit' : s.act >= 6 ? 'sit' : 'stir', lit:D().DIST.map(q => restored(q.k))}; };
// ---------- cutscenes ----------
const play = (lines, scene, done, skip) => UI().scene(lines, scene, done, {skip:!!skip});
const sceneFor = (kind, o) => { const SC = SCN(); return kind == 'door' ? SC.door() : kind == 'kingdom' ? SC.kingdom(o) : kind == 'epi' ? SC.epi(D().EPI) : kind == 'dealer' ? SC.dealer() : kind == 'gallery' ? SC.gallery() : null; };
const hearthScene = (lines, o) => SCN().hearth(lines, o);
// ---------- THE DOOR ----------
const doorLook = orig => () => { const s = S(), c = C(); if (!s) return orig();
  if (s.open) return P.go('wbhearth');
  if (KEY().carrying()) { if (KEY().canOpen()) return openDoor(); return say(KEY().whyNot(), 8); }
  orig(); const vk = (c.W.ug && c.W.ug.vk) || {};
  if ((vk.door | 0) >= 4 && !s.note) { s.note = 1; save(); talk([['', 'none', D().DOOR4], ...D().NOTE.map(t => ['', 'none', t])], () => sync()); }
  else if (s.note && (vk.door | 0) > 4) say('Whatever is on the other side is waiting for a snowflake. The note said: Storm Peak, a heavy snowfall, the cold jar from the box.' + (s.jar ? '' : ' (The box in the Round Treasury.)'), 6); };
const openDoor = () => { const s = S(); s.keySeed = s.carry.seed; s.carry = null; s.open = 1; s.act = Math.max(s.act, 1); title(D().TITLES[2]); save();
  play(D().OPEN, SCN().door(), () => { P.go('wbhearth'); play(D().ACT1, hearthScene(D().ACT1, {tansy:'stir'}), () => { s.act = Math.max(2, s.act); s.rec[0] = 1; const got = pay(D().PAY.act1); save(); sync(); say('Act I done: ' + got + '. New title: Long Carrier. Talk to Tansy by the hearth.', 7); }); }); };
// ---------- ACT II: the districts, one by one ----------
const PUZ = {wbweave:['Set the shuttles', 'loom'], wbwell:['Seal the cracks', 'well'], wbschool:['Light the lamps', 'lamps'], wbfoundry:['Pour the moulds', 'moulds'], wbkitchen:['Oil the paddles', 'paddles'], wbobs:['Turn the lenses', 'lens']};
const unlocked = i => { const s = S(); if (s.act >= 3) return true; if (s.act < 2) return false; return i == 0 || restored(D().DIST[i - 1].k); };
const nextDist = () => D().DIST.find((q, i) => unlocked(i) && !restored(q.k));
const look = k => () => { const s = S(), q = D().DIST[DI(k)]; talk([...q.intro, ['', 'none', q.look]], () => { s.d[k] = Math.max(s.d[k] | 0, 2); save(); sync(); }); };
const mites = k => () => { const s = S(), q = D().DIST[DI(k)]; talk([['', 'none', q.fight]], () => UI().push({title:'Chill-mites: ' + q.n, n:10, col:q.col}, r => { if (!r) return; s.d[k] = Math.max(s.d[k] | 0, 3); save(); sync(); say('The chill-mites are gone. ' + q.puzzle, 5); })); };
const puzzle = k => () => { const s = S(), q = D().DIST[DI(k)]; UI().PUZ[PUZ[k][1]](false, r => { if (!r) return; s.d[k] = 4; s.rec[DI(k) + 1] = 1; const got = pay(D().PAY.dist); save(); sync();
  play(q.home, hearthScene(q.home, {dist:k, ks:q.ks, noTansy:false}), () => { say(q.n + ' is restored: ' + got + '. New recipe for the Kettle Kitchen. ' + (restoredN() < 6 ? 'Tansy will tell you where next.' : ''), 7); if (restoredN() >= 6 && s.act == 2) act2Done(); }); }); };
const act2Done = () => { const s = S(); play(D().DONE2, hearthScene(D().DONE2, {}), () => { s.act = 3; save(); sync(); play(D().ACT3, (g, x, y, w, h, i, tl, t) => (i == 4 ? SCN().kingdom(true) : hearthScene(D().ACT3, {}))(g, x, y, w, h, i, tl, t), () => { say('Act III: push the Stillness back in all six districts. Grey frost has appeared in the Kingdom.', 7); sync(); }); }); };
// ---------- ACT III ----------
const pushBack = k => () => { const s = S(), q = D().DIST[DI(k)]; talk([['', 'none', D().ACT3D]], () => UI().push({title:'The Stillness: ' + q.n, n:9, big:1, col:q.col}, r => { if (!r) return; s.a3[k] = 1; save(); sync(); const left = D().DIST.filter(z => !s.a3[z.k]).length; if (left) return say('It sinks back through the floor. ' + left + ' district' + (left > 1 ? 's' : '') + ' still grey.', 5);
  const got = pay(D().PAY.act3); play(D().ACT3END, hearthScene(D().ACT3END, {}), () => { s.act = 4; save(); sync(); say('Act III done: ' + got + '.', 5); play(D().ACT4, hearthScene(D().ACT4, {}), () => { say('Act IV: bring the six kept things down from the Long Gallery to their districts.', 7); sync(); }); }); })); };
// ---------- ACT IV: the kept things ----------
const takeThing = (i, orig) => () => { const s = S(); if (s.act == 4 && !s.take[i]) { s.take[i] = 1; save(); sync(); return say('You lift ' + KEPTTXT[i][0].toLowerCase() + ' down from its niche. It is lighter than it looks. It only feels heavy. (' + Object.keys(s.take).length + ' of 6. Take it to ' + D().DIST.find(q => q.kept == i).n + '.)', 7); }
  if (s.take[i]) return say(s.ret[i] ? KEPTTXT[i][0] + ' is home now, in ' + D().DIST.find(q => q.kept == i).n + '. The niche is clean and empty, and does not seem to mind.' : 'You are carrying ' + KEPTTXT[i][0].toLowerCase() + '. It belongs in ' + D().DIST.find(q => q.kept == i).n + '.', 6); return orig(); };
const putBack = k => () => { const s = S(), q = D().DIST[DI(k)], i = q.kept; s.ret[i] = 1; const got = pay(D().PAY.ret); save(); sync(); play(D().KEPTHOME[i].scene, hearthScene(D().KEPTHOME[i].scene, {dist:k, ks:i == 5 ? [] : q.ks}), () => {
  say(KEPTTXT[i][0] + ' is home: ' + got + '. In the fight it will help: ' + D().KEPTHOME[i].help, 9); if (Object.keys(s.ret).length >= 6 && s.act == 4) { const g2 = pay(D().PAY.act4); play(D().ACT4END, hearthScene(D().ACT4END, {}), () => { s.act = 5; save(); sync(); play(D().ACT5, hearthScene(D().ACT5, {tansy:'stir'}), () => { say('Act IV done: ' + g2 + '. Act V: go to the Great Kitchen and face the Stillness.', 8); sync(); }); }); } }); };
// ---------- ACT V and after (the boss is snow-below-boss.js) ----------
const faceIt = () => { const B = A.snowBelowBoss; if (!B) return say('The floor of the Great Kitchen is quiet. Too quiet. (The fight did not load: try reloading.)', 5); const s = S(); B.start(s.won ? 1 : Math.max(1, s.ph | 0)); };
const bossWon = (secs, info) => { const s = S(), first = !s.won; s.ph = 0; s.wins = (s.wins | 0) + 1; if (!s.best || secs < s.best) s.best = secs; let got = '';
  if (first) { s.won = 1; s.act = Math.max(s.act, 6); got = pay(D().PAY.boss); title(D().TITLES[0]); s.wear.apronOwn = 1; s.wear.trailOwn = 1; s.throneKettle = 1; s.rec[7] = 1; }
  else if (s.rmPaid != today()) { s.rmPaid = today(); got = pay(D().PAY.rematch); }
  save(); try { const WC = window.WLCloud; if (WC && WC.postScore && WC.me && WC.me()) WC.postScore('wbStillness', {u:(A.username || 'player'), s:Math.max(1, 100000 - Math.round(secs*10))}, 100000); } catch (e) {}
  const back = () => { const WM = A._dbg && A._dbg.snow && A._dbg.snow().wm && A._dbg.snow().wm(); try { if (WM) WM.adm.interior('enter', 'keep'); } catch (e) {} try { if (P) P.go('wbkitchen'); } catch (e) {} };
  if (first) { back(); play(D().WIN, (g, x, y, w, h, i, tl, t) => (i >= 1 && i <= 2 ? SCN().kingdom(false) : hearthScene(D().WIN, {sitFrom:5}))(g, x, y, w, h, i, tl, t), () => {
    say('The Stillness is beaten: ' + got + '. New title: Keeper of the Warm Below. The Keeper’s apron and the kettle-steam trail are in your Keeper house wardrobe. A small kettle now sits in the Throne Room. The Keeper snowballs can be cast in the Foundry.', 12);
    play(D().EPI, SCN().epi(D().EPI), () => { s.epi = 1; s.act = 7; save(); sync(); }); }); }
  else { back(); say('The Stillness sinks back down. ' + (secs ? 'Time: ' + secs.toFixed(1) + ' s' + (secs <= s.best ? ' (your best!)' : '') + '. ' : '') + (got ? got + '.' : '(Rematch pay is once a day.)'), 7); }
  sync(); };
// ---------- THE SEVENTH NICHE ----------
const nicheChoices = () => { const s = S(), c = C(), W = c.W, L = []; let PERM = null; try { PERM = A._dbg.snow().PERM; } catch (e) {}
  L.push({kind:'jar', n:'The jar from the Long Carry', line:'A glass jar with a cork lid, still cold. On the inside of the glass there is a faint six-sided mark, where a perfect flake rode all the way down from the top of the Kingdom and did not melt.'});
  Object.keys(W.titles || {}).filter(t => !D().TITLES.includes(t)).slice(0, 3).forEach(t => L.push({kind:'title', n:'A brass plate: “' + t + '”', line:'A small brass plate with the words “' + t + '” on it. Somebody has polished it so often that the corners have gone soft.'}));
  try { const AR = A._wbAR, id = AR && AR.cur(), inf = id && AR.info(id); if (inf && inf.n) L.push({kind:'ball', n:'A ' + inf.n, line:'One ' + inf.n + ' on a stone dish, made from Foundry snow so that it will keep. It looks ready to be thrown, and patient about it.'}); } catch (e) {}
  try { if (PERM && PERM.gear && PERM.eq) { const it = PERM.gear.find(x => Object.values(PERM.eq).includes(x.id)); if (it && it.n) L.push({kind:'gear', n:'A copy of your ' + it.n, line:'A copy of your ' + it.n + ', knitted in white wool by a Keeper who wanted to get every stitch right, and very nearly did.'}); } } catch (e) {}
  if (s.des) L.push({kind:'flake', n:'Your own snowflake', line:'A snowflake cut from a sheet of ice, drawn by your own hand in the Observatory. There is only one like it. That is true of all of them, but this one is yours.'});
  if (W.mau) L.push({kind:'fur', n:'A tuft of orange fur', line:'A tuft of orange fur from the pantry floor, found right beside where the last biscuit used to be.'});
  return L; };
const nicheOpen = (test) => { const c = C(), L = nicheChoices(); c.openPanel(() => ({title:'The seventh niche', sub:'Choose one thing from your journey. It is never taken from you: a copy is kept here.' + (test ? ' (Admin test: nothing is saved.)' : ''), rows:L.map(q => ({e:'◆', n:q.n, d:q.line, btn:'Keep this', ok:true, fn:() => { c.closePanel(); if (test) { MINE.nicheTest = q; return say('Admin test: the seventh niche shows ' + q.n + ' until you leave. Nothing was saved.', 5); } const s = S(); s.niche = {kind:q.kind, n:q.n, line:q.line}; title(D().TITLES[1]); const got = pay(D().PAY.niche); save(); sync(); say('The seventh niche: ' + q.n + '. ' + q.line + ' New title: The Seventh Keeper. ' + got + '.', 12); }}))})); };
// ---------- the Keeper's Rounds (three small jobs a day; missing days loses nothing) ----------
const rounds = () => { const s = S(), t = today(); if (!s.rounds || s.rounds.day != t) s.rounds = {day:t, jobs:[], done:{}}; const R = s.rounds, ok = D().ROUNDS.map((q, i) => i).filter(i => D().ROUNDS[i][0] == 'wbhearth' || restored(D().ROUNDS[i][0])); let seed = t.split('').reduce((a, ch) => a*31 + ch.charCodeAt(0) | 0, 7) + R.jobs.length*977; let guard = 0; while (R.jobs.length < Math.min(3, ok.length) && guard++ < 200) { seed = (seed*16807 + 11) % 2147483647; const j = ok[Math.abs(seed) % ok.length]; if (!R.jobs.includes(j)) R.jobs.push(j); } return R; };   /* a day's jobs are kept; a newly restored district can top the list up to three */
const JOBN = {loom:'Knit a cloud', well:'Fill the cups', lamps:'Tidy the desks', moulds:'Cast snowballs', paddles:'Stir the kettle', lens:'Polish the lenses', sweep:'Sweep the chimney'};
const doJob = j => () => { const s = S(), q = D().ROUNDS[j], R = rounds(); if (R.done[j]) return say('Done for today. Thank you. Tomorrow there will be more. There is always more. That is the job.', 5);
  const fin = r => { if (!r) return; R.done[j] = 1; const mult = buffOn('rounds') ? 1.25 : 1, o = {frost:Math.round(D().PAY.round.frost*mult), flakes:Math.round(D().PAY.round.flakes*mult)}; const m = 1 + (buffOn('mats') ? 1 : 0); s.mats[q[2]] += m; const got = pay(o); save(); sync(); say(JOBN[q[1]] + ': done. ' + got + ' + ' + m + ' ' + D().MATS[q[2]][0].toLowerCase() + '. (' + Object.keys(R.done).length + ' of ' + R.jobs.length + ' today)', 6); };
  if (q[1] == 'sweep') return UI().push({title:'Sweep the chimney', n:8, sweep:1}, fin); UI().PUZ[q[1]](true, fin); };
// ---------- the Kettle Kitchen, the Foundry, the Designer, the house, the book ----------
const kitchen = () => { const s = S(), c = C(); c.openPanel(() => ({title:'The Kettle Kitchen', sub:'Cook with the Keepers. A dish lasts 30 minutes, and only one at a time. Recipes come home with the Keepers.' + (s.buff && s.buff.until > Date.now() ? ' Now: ' + D().RECIPES.find(r => r[2] == s.buff.k)[0] + ' (' + Math.ceil((s.buff.until - Date.now())/60000) + ' min left).' : ''),
  rows:D().RECIPES.map((r, i) => ({e:'◆', n:s.rec[i] ? r[0] : '???', d:s.rec[i] ? r[1] : 'A recipe you have not learned yet.', btn:'Cook', ok:!!s.rec[i], fn:() => { c.closePanel(); UI().cook(r[0], ok => { if (!ok) return; if (r[2] == 'town') { s.fed = (s.fed | 0) + 1; save(); return talk([['Bobbin', 'kp0', 'Oh, stew.'], ['Dipper', 'kp2', 'Big batch stew. Like before.'], ['Old Slate', 'kp3', 'Thank you. That is what everyone is trying to say. I am just the one who says it.']]); } if (r[2] == 'none') return talk([['Royal Guard Mau Mau', 'mau', 'What biscuit?']]); s.buff = {k:r[2], until:Date.now() + 30*60000}; save(); say(r[0] + ' is ready: ' + r[1] + ' for 30 minutes.', 6); }); }}))})); };
const foundry = () => { const s = S(), c = C(), M = D().MATS; c.openPanel(() => ({title:'The Foundry moulds', sub:'Cast Keeper snowballs for your belt. Materials come from the Keeper’s Rounds. You have: ' + M.map((m, i) => s.mats[i] + ' ' + m[0].toLowerCase()).join(', ') + '. Frost Crystals: ' + (A.fmt ? A.fmt(c.money.get('frost')) : c.money.get('frost')) + '.',
  rows:D().BALLS.map(b => { const fr = Math.round(b[10]*(buffOn('fudge') ? .75 : 1)), need = b[9].map((n, i) => n ? n + ' ' + M[i][0].toLowerCase() : '').filter(Boolean).join(', '), can = b[9].every((n, i) => s.mats[i] >= n) && c.money.get('frost') >= fr; return {e:'◆', n:b[1] + (s.own[b[0]] ? ' (cast)' : ''), d:b[7] + ' · ' + b[3] + ' · costs ' + (A.fmt ? A.fmt(fr) : fr) + ' Frost Crystals' + (need ? ' + ' + need : ''), btn:s.own[b[0]] ? 'Cast' : 'Cast', ok:!s.own[b[0]] && can, fn:() => { if (s.own[b[0]] || !can) return; b[9].forEach((n, i) => s.mats[i] -= n); c.money.add('frost', -fr); s.own[b[0]] = 1; save(); const AR = A._wbAR; let ok = false; try { ok = !!(AR && AR.info(b[0]) && AR.learn(b[0], 'the Foundry')); } catch (e) {} c.closePanel(); say(b[1] + ' is cast. ' + (ok ? 'It is on your snowball belt list now.' : 'It joins your belt the next time you open the Snow Kingdom.'), 6); }}; })})); };
const learnOwned = () => { const s = S(), AR = A._wbAR; if (!s || !AR) return; for (const id in s.own) { try { if (AR.info(id) && !AR.owned(id)) AR.learn(id, 'the Foundry'); } catch (e) {} } };
const designer = () => { const s = S(); UI().designer(s.des | 0, r => { if (r && r.bits != null) { s.des = r.bits; save(); say(r.bits ? 'Saved. Somewhere up in your Kingdom, now and then, your flake will fall. Catch it.' : 'Cleared. Nothing of yours will fall for now.', 6); } }); };
const climb = () => { const s = S(); UI().climb({best:s.climb.best || 0, boost:buffOn('climb')}, r => { if (!r || !r.secs) return; const secs = r.secs, pb = !s.climb.best || secs < s.climb.best; if (pb) s.climb.best = secs; let got = ''; if (s.climb.paid != today()) { s.climb.paid = today(); got = pay(D().PAY.climb); } save();
  try { const WC = window.WLCloud; if (WC && WC.postScore && WC.me && WC.me()) WC.postScore('wbChimney', {u:(A.username || 'player'), s:Math.max(1, 60000 - Math.round(secs*100))}, 60000); } catch (e) {} say('The Chimney Climb: ' + secs.toFixed(1) + ' s' + (pb ? ' (your best!)' : '') + (got ? ' · ' + got : '') + '.', 6); }); };
const house = () => { const s = S(), c = C(), H = s.house; c.openPanel(() => ({title:'Your Keeper house', sub:'Decorate it. Things cost Frost Crystals (you have ' + (A.fmt ? A.fmt(c.money.get('frost')) : c.money.get('frost')) + '). Tap again to put a thing away or bring it back out.',
  rows:D().DECOR.map(q => ({e:'◆', n:q[1] + (H.own[q[0]] ? (H.on[q[0]] ? ' (out)' : ' (put away)') : ''), d:H.own[q[0]] ? 'Yours.' : (A.fmt ? A.fmt(q[2]) : q[2]) + ' Frost Crystals', btn:H.own[q[0]] ? (H.on[q[0]] ? 'Put away' : 'Bring out') : 'Buy', ok:H.own[q[0]] || c.money.get('frost') >= q[2], fn:() => { if (!H.own[q[0]]) { if (c.money.get('frost') < q[2]) return; c.money.add('frost', -q[2]); H.own[q[0]] = 1; H.on[q[0]] = 1; } else H.on[q[0]] = H.on[q[0]] ? 0 : 1; save(); MINE.houseDirty = 1; }}))})); };
const wardrobe = () => { const s = S(), c = C(), w = s.wear; if (!w.apronOwn && !w.trailOwn) return say('An empty peg and a hook. Something will hang here one day.', 4); c.openPanel(() => ({title:'The wardrobe', sub:'The Keeper’s apron and the kettle-steam trail. Wear them out in the Kingdom.', rows:[['apron', 'The Keeper’s apron', 'A big knitted apron, mended in all the right places.'], ['trail', 'The kettle-steam trail', 'A soft puff of kettle steam follows you about.']].filter(q => w[q[0] + 'Own']).map(q => ({e:'◆', n:q[1] + (w[q[0]] ? ' (wearing)' : ''), d:q[2], btn:w[q[0]] ? 'Take off' : 'Wear', ok:true, fn:() => { w[q[0]] = w[q[0]] ? 0 : 1; save(); }}))})); };
const book = () => { const s = S(), c = C(), n = Object.keys(s.drw).length; c.openPanel(() => ({title:'The book of drawings', sub:n + ' of 12 drawings found. They are pinned up all over the town. ' + (n >= 12 ? 'All of them. Old Slate is very pleased and pretending not to be.' : ''), rows:D().DRAWINGS.map((q, i) => ({e:'◆', n:s.drw[i] ? 'Drawing ' + (i + 1) : '???', d:s.drw[i] ? q[1] : 'Somewhere in ' + D().DIST.find(z => z.k == q[0]).n + '.', btn:'', ok:false, fn:() => {}}))})); };
const found = (kind, i, line) => () => { const s = S(), M = kind == 'drw' ? s.drw : s.thim, total = kind == 'drw' ? 12 : 10; if (M[i]) return say(line, 5); M[i] = 1; const n = Object.keys(M).length; let got = ''; if (n >= total) got = pay(kind == 'drw' ? D().PAY.drawings : D().PAY.thimbles); save(); sync(); say(line + ' (' + n + ' of ' + total + (kind == 'drw' ? ' drawings' : ' lost thimbles') + (got ? '. All of them! ' + got : '') + ')', 6); };
// ---------- Keepers' small talk ----------
const KTALK = [['The looms are going. Listen. Clack-clack.', 'A cloud is just knitting with ambition.'], ['I have darned my own thumb twice today. That is a record.', 'The clouds are coming out softer. That is your doing.'], ['Have a cup. Any cup. Not that one. That one is mine.', 'The water is warm again. It is a very good well. I said so before. I was right.'], ['Sit up straight. That was not for you. That was a habit.', 'Six arms. Always six. Write it down.'],
  ['Do not touch the moulds while they are hot. Or cold. Do not touch the moulds.', 'Perfect. Perfect. Not perfect. Perfect.'], ['Second-best spoon. It is fine. It is a fine spoon.', 'More cocoa? That was not a question.'], ['Stoke. Stoke. Wait. Stoke.', 'The kettle likes you. You can tell by the steam. Do not ask me how.'], ['Every flake is different. I checked. Not all of them. A lot of them.', 'I can see the sky from here. Not really. But I like to think.']];
const keeperTalk = i => () => { const L = KTALK[i]; talk([[D().KEEPERS[i][0], 'kp' + i, L[Math.floor(Math.random()*L.length)]]]); };
// ---------- stations: rebuilt from the state every time something changes ----------
const ST = (x, y, n, fn) => ({x, y, n, fn});
const stHearth = () => { const s = S(), H = RM().HSPOT, L = [];
  L.push(ST(H.tansy[0], H.tansy[1], 'Tansy, the Last Keeper', tansyTalk)); L.push(ST(H.kettle[0], H.kettle[1], 'The great kettle', () => say(s.won ? 'The kettle roars softly, like a very large cat asleep. Up there, it is snowing.' : restoredN() >= 6 ? 'The kettle is boiling properly now. The steam climbs the chimneys in long slow breaths.' : 'The great kettle sighs. It is only just warm. It sounds tired, the way a very old person sounds tired.', 5)));
  D().DIST.forEach((q, i) => { const [x, y] = H.doors[i]; L.push(unlocked(i) ? ST(x, y, q.n, () => P.go(q.k)) : ST(x, y, 'A dark doorway', () => say('It is dark and cold through there. Tansy has not shown you that one yet.', 4))); });
  if (s.act >= 3) L.push(ST(H.house[0], H.house[1], 'Your Keeper house', () => P.go('wbhouse'))); if (s.won) L.push(ST(H.chimney[0], H.chimney[1], 'The great chimney (the Chimney Climb)', climb)); if (restoredN() >= 1) L.push(ST(H.board[0], H.board[1], 'The rounds board', roundsBoard));
  const R = s.act >= 2 && restoredN() >= 1 ? rounds() : null; if (R) R.jobs.forEach(j => { if (D().ROUNDS[j][0] == 'wbhearth' && !R.done[j]) L.push(ST(560, 250, 'Today’s round: ' + JOBN[D().ROUNDS[j][1]], doJob(j))); });
  thimbles('wbhearth', L); return L; };
const roundsBoard = () => { const R = rounds(); talk([['', 'none', 'A slate board by the hearth, in chalk. TODAY: ' + R.jobs.map(j => JOBN[D().ROUNDS[j][1]] + ' (' + D().DIST.concat([{k:'wbhearth', n:'the hearth'}]).find(q => q.k == D().ROUNDS[j][0]).n + ')' + (R.done[j] ? ', done' : '')).join('; ') + '. Underneath, smaller: Missing a day is allowed. We have all done it.']]); };
const thimbles = (room, L) => D().THIMBLES.forEach((q, i) => { if (q[0] == room && !S().thim[i] && S().act >= 2) L.push(ST(q[1], q[2], 'Something small and shiny', found('thim', i, 'A thimble. Somebody lost it a very long time ago and has probably stopped looking. You keep it safe.'))); });
const stDist = k => { const s = S(), i = DI(k), q = D().DIST[i], SP = RM().SPOT, L = [], d = s.d[k] | 0, done = d >= 4;
  if (s.act == 2 && !done) { if (d < 2) L.push(ST(SP.main[0], SP.main[1], 'Look around', look(k))); else if (d == 2) L.push(ST(SP.main[0], SP.main[1], 'Shoo the chill-mites', mites(k))); else L.push(ST(SP.main[0], SP.main[1], PUZ[k][0], puzzle(k))); }
  else if (s.act == 3 && !s.a3[k]) L.push(ST(SP.main[0], SP.main[1], 'Push the Stillness back', pushBack(k)));
  else if (k == 'wbkitchen' && s.act >= 5) L.push(ST(SP.main[0], SP.main[1], s.won ? 'The Stillness (rematch)' : 'Face the Stillness', faceIt));
  else if (done) L.push(ST(SP.main[0], SP.main[1], 'Look around', () => say(q.n + ' is warm and busy. ' + (s.act >= 3 && !s.won ? 'Somewhere under the floor, something grey is listening.' : 'It sounds like a town.'), 5)));
  if (done) { q.ks.forEach((ki, n) => { const sp = n ? SP.k2 : SP.k1; L.push(ST(sp[0], sp[1], D().KEEPERS[ki][0], keeperTalk(ki))); });
    D().DRAWINGS.forEach((dq, di) => { if (dq[0] != k) return; const n = D().DRAWINGS.slice(0, di).filter(z => z[0] == k).length, sp = n ? SP.drw1 : SP.drw0; L.push(ST(sp[0], sp[1], s.drw[di] ? 'A drawing' : 'A drawing pinned to the wall', found('drw', di, dq[1]))); });
    if (s.act == 4 && s.take[q.kept] && !s.ret[q.kept]) L.push(ST(SP.kept[0], SP.kept[1], 'Put back ' + KEPTTXT[q.kept][0].toLowerCase(), putBack(k)));
    else if (s.ret[q.kept]) L.push(ST(SP.kept[0], SP.kept[1], KEPTTXT[q.kept][0], () => say(KEPTTXT[q.kept][1], 8)));
    const R = rounds(); R.jobs.forEach(j => { if (D().ROUNDS[j][0] == k && !R.done[j]) L.push(ST(SP.job[0], SP.job[1], 'Today’s round: ' + JOBN[D().ROUNDS[j][1]], doJob(j))); });
    if (k == 'wbobs') L.push(ST(SP.extra[0], SP.extra[1], 'The Snowflake Designer', designer)); if (k == 'wbfoundry') L.push(ST(SP.extra[0], SP.extra[1], 'The Foundry moulds', foundry)); if (k == 'wbkitchen') L.push(ST(SP.extra[0], SP.extra[1], 'Cook with the Keepers', kitchen)); if (k == 'wbschool') L.push(ST(SP.extra[0], SP.extra[1], 'The book of drawings', book));
    if (k == 'wbkitchen' && s.epi) L.push(ST(SP.pantry[0], SP.pantry[1], 'The pantry', () => say('The Keepers’ pantry. Every shelf is full except one. On that one there is a single crumb, and a small orange hair.', 5)));
    if (k == 'wbschool' && s.epi) L.push(ST(SP.guy[0], SP.guy[1], 'A fake moustache', () => say('A fake moustache, slightly crooked, left on the last desk. Nobody was here. Nobody is still not here.', 5))); }
  thimbles(k, L); return L; };
const stHouse = () => { const s = S(), H = RM().HUSPOT, L = [ST(H.decor[0], H.decor[1], 'Decorate', house), ST(H.wardrobe[0], H.wardrobe[1], 'The wardrobe', wardrobe)]; thimbles('wbhouse', L); return L; };
const tansyTalk = () => { const s = S();
  if (s.act == 2) { const q = nextDist(); if (!q) return say('Listen to it. The town. Go on, go and listen.', 4); if ((s.d[q.k] | 0) == 0) return talk(q.intro, () => { s.d[q.k] = Math.max(s.d[q.k] | 0, 1); save(); sync(); say('Go to ' + q.n + ': the door with the ' + ['red', 'green', 'gold', 'brown', 'yellow', 'purple'][DI(q.k)] + ' light.', 5); }); return say('The ' + q.n.replace(/^The /, '') + ' needs you. The door with the ' + ['red', 'green', 'gold', 'brown', 'yellow', 'purple'][DI(q.k)] + ' light.', 5); }
  if (s.act == 3) { const left = D().DIST.filter(q => !s.a3[q.k]); return say('It is in ' + left.map(q => q.n).join(', ') + '. Push it back down. Keep moving.', 6); }
  if (s.act == 4) { const left = [0, 1, 2, 3, 4, 5].filter(i => !s.ret[i]); return say(left.filter(i => !s.take[i]).length ? 'The kept things are up in the Long Gallery. Go up the way you came: past the Lowest Stair, the Round Treasury, the round stair.' : 'Take each one to where it belongs. ' + left.map(i => KEPTTXT[i][0]).join(', ') + '.', 6); }
  if (s.act == 5) return say('The Great Kitchen. It is coming up under the kettle. I will be stirring.', 5);
  if (s.act >= 7 && !s.niche) return play(D().NICHE, SCN().gallery(), () => { P.go('vkgal'); nicheOpen(false); });
  if (s.act >= 7) return postMenu();
  return say('Help? Yes. Thank you.', 3); };
const postMenu = () => { const s = S(), c = C(), R = rounds(); c.openPanel(() => ({title:'Tansy, the Last Keeper', sub:'“Sit. Have some cocoa. Then do something useful. In that order.”', rows:[
  {e:'◆', n:'Today’s rounds', d:Object.keys(R.done).length + ' of ' + R.jobs.length + ' done: ' + R.jobs.map(j => JOBN[D().ROUNDS[j][1]]).join(', '), btn:'', ok:false, fn:() => {}},
  {e:'◆', n:'The Stillness rematch', d:(s.best ? 'Your best: ' + s.best.toFixed(1) + ' s. ' : '') + 'In the Great Kitchen. Pays once a day.', btn:'', ok:false, fn:() => {}},
  {e:'◆', n:'The Chimney Climb', d:(s.climb.best ? 'Your best: ' + s.climb.best.toFixed(1) + ' s. ' : '') + 'At the great chimney. Pays once a day.', btn:'', ok:false, fn:() => {}},
  {e:'◆', n:'Collections', d:Object.keys(s.drw).length + ' of 12 drawings · ' + Object.keys(s.thim).length + ' of 10 thimbles · ' + Object.keys(s.rec).length + ' of 8 recipes · ' + (s.desN | 0) + ' of your own flakes caught', btn:'', ok:false, fn:() => {}},
  {e:'◆', n:'Leaderboards', d:'The fastest Stillness rematches and Chimney Climbs (needs the online arcade).', btn:'Open', ok:true, fn:() => boards()},
  {e:'◆', n:'The seventh niche', d:s.niche ? s.niche.n : 'Empty', btn:'', ok:false, fn:() => {}}]})); };
const BOARD = {}; const top = k => { const WC = window.WLCloud; if (!BOARD[k] && WC && WC.top) { BOARD[k] = []; WC.top(k, 10).then(r => { BOARD[k] = r || []; }).catch(() => {}); } return BOARD[k] || []; };
const boards = () => { const c = C(); c.openPanel(() => { const row = (k, cap, div, n) => top(k).map((r, i) => ({e:String(i + 1), n:(r.u || r.name || 'player'), d:n + ': ' + ((cap - (r.s | 0))/div).toFixed(1) + ' s', btn:'', ok:false, fn:() => {}}));
  const a = row('wbStillness', 100000, 10, 'The Stillness'), b2 = row('wbChimney', 60000, 100, 'The Chimney Climb'); return {title:'Leaderboards of the Warm Below', sub:window.WLCloud ? 'Fastest times. Refreshes while open.' : 'The leaderboards need the online arcade.', rows:[{e:'◆', n:'THE STILLNESS', d:a.length ? '' : 'No times yet.', btn:'', ok:false, fn:() => {}}, ...a, {e:'◆', n:'THE CHIMNEY CLIMB', d:b2.length ? '' : 'No times yet.', btn:'', ok:false, fn:() => {}}, ...b2]}; }); };
const sync = () => { if (!P || !S()) return; for (const k of Object.keys(MINE.rooms || {})) { const f = P.FL[P.idx[k]]; if (!f) continue; const L = k == 'wbhearth' ? stHearth() : k == 'wbhouse' ? stHouse() : stDist(k); f.stations.length = 0; f.stations.push(...L); }
  const vk = P.FL[P.idx.vkdoor]; if (vk && MINE.doorSt) MINE.doorSt.n = S().open ? 'The open door' : 'The sealed door';
  const gal = P.FL[P.idx.vkgal]; if (gal && MINE.galTake) { const s = S(); (MINE.galTake || []).forEach((st, i) => { if (s.act == 4 && !s.take[i]) st.n = 'Take down ' + KEPTTXT[i][0].toLowerCase(); else st.n = KEPTTXT[i][0]; }); if (MINE.nicheSt) MINE.nicheSt.n = s.niche ? s.niche.n : 'An empty niche'; } };
// ---------- the rooms' moving bits ----------
const liveDist = k => (g, t) => { const s = S(), a = ART(), on = restored(k), q = D().DIST[DI(k)], SP = RM().SPOT; RM().LIVE6[k](g, t, on); if (!on) RM().coldOver(g, 576, 280, t, 1);
  if (s.act >= 3 && !s.won && !s.a3[k]) for (const [x, y] of [[120, 200], [450, 210], [288, 120]]) a.greyPatch(g, x, y, 50, t, .7);
  if (on) q.ks.forEach((ki, n) => { const sp = n ? SP.k2 : SP.k1; a.kp(g, sp[0], sp[1] - 16, .9, ki, {t:t + n*2, pose:k == 'wbkitchen' ? 'stir' : 'stand', dir:n ? -1 : 1}); });
  if (s.ret[q.kept]) { a.rbox(g, SP.kept[0] - 24, SP.kept[1] - 40, 48, 8, '#8a6a44', 2, 1.8); drawKept(g, SP.kept[0], SP.kept[1] - 42, q.kept, t); }
  if (k == 'wbkitchen' && s.act == 5 && !s.won) a.stillness(g, 288, 150, 40, t, 0, false);
  if (on) D().DRAWINGS.forEach((dq, di) => { if (dq[0] != k || s.drw[di]) return; const n = D().DRAWINGS.slice(0, di).filter(z => z[0] == k).length, sp = n ? SP.drw1 : SP.drw0; a.rbox(g, sp[0] - 12, sp[1] - 60, 24, 20, '#f4efe6', 2, 1.4); }); };
const drawKept = (g, x, y, i, t) => { const a = ART(); a.ol(g, 1.6); g.lineJoin = 'round'; if (i == 0) { g.fillStyle = '#c8402f'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 6, y - 12); g.quadraticCurveTo(x, y - 18, x + 6, y - 12); g.lineTo(x + 6, y); g.closePath(); g.fill(); g.stroke(); }
  if (i == 1) a.rbox(g, x - 6, y - 13, 12, 13, '#e6dcc4', 2, 1.6); if (i == 2) { a.rbox(g, x - 9, y - 16, 18, 16, '#b08a5a', 1, 1.6); a.circ(g, x, y - 8, 4, '#b08a5a', 1.1); } if (i == 3) a.circ(g, x, y - 8, 7, '#f6fbff', 1.6); if (i == 4) { g.save(); g.translate(x, y - 8); g.rotate(-.6); a.rbox(g, -2, -10, 4, 18, '#a07a4a', 1.5, 1.4); a.ell(g, 0, -12, 4, 5.5, '#a07a4a', 1.4); g.restore(); } if (i == 5) { g.strokeStyle = '#d8a84a'; g.lineWidth = 1.8; g.beginPath(); g.arc(x - 6, y - 8, 4.5, 0, TAU); g.stroke(); } };
const liveHouse = (g, t) => { const s = S(), H = s.house; for (const q of D().DECOR) if (H.own[q[0]] && H.on[q[0]]) RM().DECORART[q[0]](g, q[3], q[4], t); };
// the Long Gallery after Act IV: a taken thing leaves its niche clean and empty; the seventh niche shows what you chose
const NX = [60, 136, 212, 288, 364, 440, 516];
const liveGallery = (g, t) => { const s = S(); if (!s) return; const a = ART(); for (let i = 0; i < 6; i++) if (s.take[i]) { g.fillStyle = '#141826'; g.beginPath(); g.moveTo(NX[i] - 16, -9); g.lineTo(NX[i] - 16, -40); g.arc(NX[i], -40, 16, Math.PI, 0); g.lineTo(NX[i] + 16, -9); g.closePath(); g.fill(); }
  const n = s.niche || MINE.nicheTest; if (n) { const x = NX[6], y = -12; g.fillStyle = 'rgba(255,214,150,' + (.12 + .05*Math.sin(t*2)).toFixed(3) + ')'; g.beginPath(); g.arc(x, -30, 22, 0, TAU); g.fill();
    if (n.kind == 'jar') a.jar(g, x, y, .55, 0, 0, s.keySeed || 7, t); else if (n.kind == 'flake') a.myFlake(g, x, y - 12, 12, s.des, '#ffffff', 0); else if (n.kind == 'fur') { g.fillStyle = '#f08a3a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x - 6 + k*3, y - 4, 2, 6, -.3 + k*.15, 0, TAU); g.fill(); } } else if (n.kind == 'ball') a.circ(g, x, y - 7, 7, '#e8f2fa', 1.6); else if (n.kind == 'gear') a.rbox(g, x - 8, y - 14, 16, 14, '#f4efe6', 3, 1.6); else { a.rbox(g, x - 11, y - 10, 22, 9, '#c8a04a', 2, 1.6); } } };
const liveDoorOpen = (g, t) => { const s = S(); if (!s || !s.open) return; const x = 192; g.fillStyle = 'rgba(255,214,150,.9)'; g.beginPath(); g.moveTo(x - 34, -3); g.lineTo(x - 34, -44); g.arc(x, -44, 34, Math.PI, 0); g.lineTo(x + 34, -3); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,190,120,' + (.25 + .1*Math.sin(t*2)).toFixed(2) + ')'; g.beginPath(); g.ellipse(x, 30, 60, 30, 0, 0, TAU); g.fill(); };
const liveThroneKettle = (g, t) => { const s = S(); if (!s || !s.throneKettle || !MINE.throneW) return; ART().kettle(g, MINE.throneW*.82, 46, .16, t, 1); };
// ---------- PLACE: called through the vault's place (snow-castle-inside.js → A.snowUnderVault.place) ----------
const place = o => { P = o; const s = S(); if (!s || o.idx.vkdoor == null) return; const {R, add} = o; MINE = {rooms:{}, nicheTest:MINE.nicheTest};
  const vkd = o.FL[o.idx.vkdoor], dst = vkd.stations.find(q => q.n == 'The sealed door'); if (dst) { const f0 = dst.fn; dst.fn = doorLook(f0); MINE.doorSt = dst; } vkd.live.push(liveDoorOpen);
  const vkr = o.FL[o.idx.vkround], box = vkr && vkr.stations.find(q => q.n == 'A plain wooden box'); if (box) { const b0 = box.fn; box.fn = () => { const s2 = S(); if (s2.note && !s2.jar) { s2.jar = 1; save(); return talk([['', 'none', D().JAR]], () => say('You have the cold jar. Now: Storm Peak, in a heavy snowfall.', 5)); } return b0(); }; }
  const gal = o.FL[o.idx.vkgal]; if (gal) { MINE.galTake = []; for (let i = 0; i < 6; i++) { const st = gal.stations.find(q => q.n == KEPTTXT[i][0]); if (st) { const f0 = st.fn; st.fn = takeThing(i, f0); MINE.galTake[i] = st; } }
    const ns = gal.stations.find(q => q.n == 'An empty niche'); if (ns) { const n0 = ns.fn; ns.fn = () => { const s2 = S(); if (s2.niche) return say(s2.niche.line, 8); if (s2.act >= 7) return nicheOpen(false); return n0(); }; MINE.nicheSt = ns; } gal.live.push(liveGallery); }
  const den = o.FL[o.idx.ugden]; if (den) { const ds = den.stations.find(q => q.x == 288 && q.y == 140) || den.stations[0]; if (ds) { const d0 = ds.fn; ds.fn = () => { const s2 = S(); if (s2.epi && !s2.dealerSaid) { s2.dealerSaid = 1; save(); return play(D().DEALER, SCN().dealer(), () => {}); } return d0(); }; } }
  if (o.idx.throne != null) { const th = o.FL[o.idx.throne]; MINE.throneW = th.w; th.live.push(liveThroneKettle); }
  if (!s.open && !s.note && !(s.act > 0)) { KEY().setRooms(R); }   /* nothing of the chapter exists yet: only the walk is tracked */
  R.wbhearth = {k:'wbhearth', n:'Warm Below', fl:'WB', lv:12, par:'vkdoor', dx:192, built:true};
  D().DIST.forEach((q, i) => { R[q.k] = {k:q.k, n:q.n.replace(/^The /, ''), fl:'WB', lv:12, par:'wbhearth', dx:RM().HSPOT.doors[i][0], built:true}; });
  R.wbhouse = {k:'wbhouse', n:'Keeper house', fl:'WB', lv:12, par:'wbhearth', dx:RM().HSPOT.house[0], built:true};
  add('wbhearth', {w:768, h:300, wall:'#3a2620', floor:'#5a3a2a', kind:'den', bare:true, name:'The Warm Below', props:[], paint:RM().paintHearth, live:[RM().liveHearth(hearthState)], stations:[]}); MINE.rooms.wbhearth = 1;
  D().DIST.forEach(q => { add(q.k, {w:576, h:280, wall:'#3a2620', floor:'#5a3a2a', kind:'den', bare:true, name:q.n, props:[], paint:RM().P6[q.k], live:[liveDist(q.k)], stations:[]}); MINE.rooms[q.k] = 1; });
  add('wbhouse', {w:480, h:260, wall:'#4a3a30', floor:'#6a5040', kind:'den', bare:true, name:'Your Keeper house', props:[], paint:RM().paintHouse, live:[liveHouse], stations:[]}); MINE.rooms.wbhouse = 1;
  KEY().setRooms(R); sync(); learnOwned(); };
// the vault's place runs first (it adds the Long Gallery, the Round Treasury and the Lowest Stair), then ours
const hookVault = () => { const V = A.snowUnderVault; if (!V || V._wb) return !!(V && V._wb); const p0 = V.place; V.place = o => { p0(o); try { place(o); } catch (e) { console.error('[warm below] place', e); } }; V._wb = 1; return true; };
if (!hookVault()) { let n = 0; const iv = setInterval(() => { if (hookVault() || ++n > 120) clearInterval(iv); }, 300); }
// ---------- the Keeper snowball family joins the Arsenal ONLY for players who have reached the Lowest Stair (the secret) ----------
const inject = () => { const DT = A.snowBallData; if (!DT || !DT.FAM || DT.FAM.keeper) return; DT.FAM.keeper = ['Keeper Snow', '#f6efe2', '#d08a4a', 'cloud', 600]; DT.STORY = DT.STORY || {}; for (const b of D().BALLS) { DT.T.push(b.slice(0, 9)); DT.STORY[b[0]] = ['wbNever', 'Cast in the Foundry, far below']; } };
const hookArs = () => { const base = A.snowArsenal; if (!base || base._wb) return !!(base && base._wb); A.snowArsenal = C2 => { try { const ow = C2 && C2.PERM && C2.PERM.ow, ug = ow && ow.ug; if (ow && ((ow.wb && (ow.wb.note || ow.wb.open)) || (ug && ug.vk && (ug.vk.door | 0) >= 1))) inject(); } catch (e) {} const r = base(C2); A._wbAR = r; setTimeout(learnOwned, 0); return r; }; A.snowArsenal._wb = 1; return true; };
if (!hookArs()) { let n = 0; const iv = setInterval(() => { if (hookArs() || ++n > 60) clearInterval(iv); }, 300); }
// ---------- music: the Warm Below's own tune while you are down here (original, credited as Wilderland Arcade) ----------
const MUS = () => { const M = window.WLMusic; if (!M || !M.addArea || MUS.done) return; MUS.done = 1;
  M.addArea('kd_below', {n:'The Kettle Waltz', bpm:96, beats:6, lead:'triangle', arpW:'sine', bassW:'triangle', arp:'waltz', bass:'waltz', drums:'..h.h.', echo:.35, form:['I', 'A', 'A', 'B', 'A', 'C', 'A'],
    I:{ch:'F C F C', mel:'A4 . . C5 . . | G4 . . E4 . . | F4 . A4 . C5 . | E5 . . - - -'},
    A:{ch:'F Dm Bb C F Am Bb C', mel:'C5 . A4 . F4 . | D5 . . A4 . . | D5 . F5 . D5 . | C5 . . G4 . . | A4 . C5 . F5 . | E5 . . C5 . . | D5 . C5 . A#4 . | A4 . . G4 . .'},
    B:{ch:'Bb F Gm C Bb F G C', mel:'F5 . D5 . A#4 . | A4 . C5 . F5 . | G5 . . F5 E5 . | E5 . . C5 . . | D5 . F5 . A#5 . | A5 . . F5 . . | G5 . A5 . B4 . | C5 . . - - .'},
    C:{ch:'Dm Am Bb F Gm Dm C C', mel:'D5 . . F5 . . | E5 . . C5 . . | D5 . A#4 . D5 . | C5 . . A4 . . | A#4 . . D5 . . | A4 . . F4 . . | G4 . A4 . A#4 . | C5 . . . - -'}}, []);
  M.addArea('kd_still', {n:'The Long Quiet', bpm:60, lead:'sine', arpW:'sine', bassW:'sine', arp:'off', bass:'whole', drums:'', echo:.6, form:['I', 'A', 'A', 'B', 'A', 'C', 'A'],
    I:{ch:'Am Am Em Em', mel:'A4 . . . . . . . | - - - - - - - - | E4 . . . . . . . | - - - - - - - -'},
    A:{ch:'Am F C G Am F E E', mel:'A4 . . . - - - - | - - - - C5 . . . | - - - - - - - - | B4 . . . - - - - | - - A4 . . . - - | - - - - - - - - | G#4 . . . . . . . | - - - - - - - -'},
    B:{ch:'F G Am Am F G E E', mel:'- - - - F4 . . . | - - G4 . . . - - | - - - - - - - - | A4 . . . . . . . | - - - - - - C5 . | . . B4 . . . - - | - - - - - - - - | E4 . . . . . . .'},
    C:{ch:'Dm Am Dm E Dm Am E Am', mel:'D5 . . . - - - - | - - - - - - - - | F4 . . . - - - - | - - - - G#4 . . . | - - - - - - - - | C5 . . . - - - - | B4 . . . - - - - | A4 . . . . . . .'}}, []); };
let held = '';
const music = want => { const M = window.WLMusic; if (!M || !M.mood) return; MUS(); if (want) { if (held != want) { held = want; A._musHold = 'wb'; try { M.mood(want); } catch (e) {} } } else if (held) { held = ''; if (A._musHold == 'wb') A._musHold = 0; try { M.mood((M.areaFor && M.areaFor('castle')) || 'action'); } catch (e) {} } };
const tick = (dt, X) => { const s = S(); if (!s) return; const c = C(), W = c.W, room = W.ins && W.ins.id == 'keep' && W.cin ? W.cin.at : null; const B = A.snowBelowBoss, fight = B && B.active && B.active();
  music(fight ? B.tune() : room && MINE.rooms && MINE.rooms[room] ? 'kd_below' : ''); if (MINE.houseDirty) { MINE.houseDirty = 0; } if (MINE.nicheTest && room != 'vkgal' && MINE._ntRoom == 'vkgal') MINE.nicheTest = null; MINE._ntRoom = room; };
const HOOK = A.snowBelowHooks = A.snowBelowHooks || {tick:[], draw:[]};
HOOK.tick.push(tick); HOOK.tick.push((dt, X) => UI().tick(dt, X)); HOOK.draw.push((g, VW, VH, X) => UI().draw(g, VW, VH, X));
// ---------- admin (Snow Kingdom admin only; games-more3.js adds these rows to the Snow Kingdom's own admin list) ----------
const setAct = n => { const s = S(true); n = Math.max(0, Math.min(7, n | 0)); if (n >= 1) { s.note = 1; s.jar = 1; s.open = 1; s.carry = null; } if (n >= 3) D().DIST.forEach(q => { s.d[q.k] = 4; }); if (n >= 4) D().DIST.forEach(q => { s.a3[q.k] = 1; }); if (n >= 5) for (let i = 0; i < 6; i++) { s.take[i] = 1; s.ret[i] = 1; } if (n >= 6) { s.won = 1; s.wear.apronOwn = s.wear.trailOwn = 1; s.throneKettle = 1; } if (n >= 7) s.epi = 1;
  if (n < 7) delete s.epi; if (n < 6) delete s.won; s.act = n == 1 ? 2 : n; for (let i = 0; i <= Math.min(7, n + 1); i++) s.rec[i] = 1; save(); sync(); return s.act; };
const adm = {state:() => { const s = S(); return s ? JSON.parse(JSON.stringify({...s, restored:restoredN(), home:homeList()})) : null; }, flake:() => KEY().adm.give(), skip:() => KEY().adm.skip(), open:() => { const s = S(); if (!s.carry) KEY().adm.skip(); s.carry.camp = 1; s.carry.walk = (KEY().chain() || []).slice(); openDoor(); return true; },
  act:setAct, restore:i => { const s = S(), q = D().DIST[(i | 0) - 1]; if (!q) return false; if (s.act < 2) setAct(2); s.d[q.k] = 4; save(); sync(); if (restoredN() >= 6 && s.act == 2) act2Done(); return true; }, ret:i => { const s = S(); i = (i | 0) - 1; if (i < 0 || i > 5) return false; if (s.act < 4) setAct(4); s.take[i] = 1; s.ret[i] = 1; save(); sync(); return true; },
  boss:ph => { const s = S(); if (s.act < 5) setAct(5); const B = A.snowBelowBoss; return B ? B.start(Math.max(1, Math.min(8, ph | 0)), true) : false; }, grey:() => { const s = S(); s.greyF = KEY().greyOn() ? 0 : 1; save(); return KEY().greyOn(); }, greyAuto:() => { delete S().greyF; save(); return KEY().greyOn(); },
  unlock:() => { const s = S(true); if (s.act < 3) setAct(3); s.mats = [99, 99, 99, 99]; D().BALLS.forEach(b => { s.own[b[0]] = 1; }); inject(); learnOwned(); if (!s.des) s.des = 0b101010110101; save(); sync(); return true; }, niche:() => nicheOpen(true), go:k => !!(P && P.go(k || 'wbhearth')), sync, rounds:() => rounds(), doJob:j => doJob(j)(),
  won:secs => bossWon(secs || 600, {}), choices:() => nicheChoices(), reset:() => { const c = C(); if (c) { delete c.W.wb; save(); sync(); } }};
A.snowBelowAdmin = api => [
  {label:'Warm Below: give me a perfect flake in a cold jar (note + jar too)', run:() => { api.open(); adm.flake(); }},
  {label:'Warm Below: skip the Long Carry (the flake has walked every stair)', run:() => { api.open(); adm.skip(); }},
  {label:'Warm Below: open the door now (plays the opening)', run:() => { api.open(); adm.open(); }},
  {label:'Warm Below: jump to act (1 door open · 2 districts · 3 the Stillness creeps · 4 kept things · 5 the fight · 6 won · 7 epilogue done)', num:1, min:1, max:7, run:n => { api.open(); adm.act(n); }},
  {label:'Warm Below: restore a district (1 Weavers 2 Cup-Well 3 School 4 Foundry 5 Kitchen 6 Observatory)', num:1, min:1, max:6, run:n => { api.open(); adm.restore(n); }},
  {label:'Warm Below: return a kept thing (1 mitten 2 cup 3 drawing 4 snowball 5 spoon 6 spectacles)', num:1, min:1, max:6, run:n => { api.open(); adm.ret(n); }},
  {label:'Warm Below: start the Stillness at phase (1-8)', num:1, min:1, max:8, run:n => { api.open(); adm.boss(n); }},
  {label:'Warm Below: toggle the grey-frost world event', run:() => { api.open(); adm.grey(); }},
  {label:'Warm Below: unlock the Snowflake Designer and every Foundry type', run:() => { api.open(); adm.unlock(); }},
  {label:'Warm Below: fill the seventh niche (test only, nothing saved)', run:() => { api.open(); adm.niche(); }},
  {label:'Warm Below: go to the hearth cavern', run:() => { api.open(); const WM = A._dbg && A._dbg.snow && A._dbg.snow().wm && A._dbg.snow().wm(); try { WM.adm.interior('enter', 'keep'); } catch (e) {} setTimeout(() => adm.go('wbhearth'), 150); }}];
A.snowBelow = {place, sync, adm, bossWon, KEPTTXT, S, nicheChoices, rounds, worldThings:() => {}, music, setPh:ph => { const s = S(); if (s) { s.ph = ph; save(); } }};
})();
