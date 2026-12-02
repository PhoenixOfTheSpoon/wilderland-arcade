// Wilderland Arcade · Snow Kingdom · THE WARM BELOW · THE KEY: "THE LONG CARRY" (snow-below-key.js) — A.snowBelowKey
// The sealed door at the Lowest Stair (snow-under-vault.js) is waiting for a snowflake. A real one. A perfect one.
//  1. Look at the door a 4th time: the extra line, and the Last Keeper slides a note under it (W.wb.note).
//  2. The plain wooden box in the Round Treasury now holds a cold glass jar (W.wb.jar).
//  3. Storm Peak, in a heavy snowfall (it comes and goes: heavy for 95 s of every 150 s): "Hold up the jar" → the catch (snow-below-ui.js).
//     Every perfect flake is a new generated six-sided pattern (its seed is kept with the jar).
//  4. THE LONG CARRY (W.wb.carry {seed, melt 0-100, cracks, camp, walk:[Underground rooms walked since the last jump], t}):
//     heat raises the melt bar (fires and Lit's heat through W.fx.heat, Camp Cocoa, warm or crowded castle rooms, other buildings); open snow lets it
//     cool again; teammates close by shade it; every hit adds a crack (+6 melt, and it melts a little faster). Fast travel between the Kingdom's
//     snowy waystones is fine; inside the Underground any jump (a waystone, the Den's travel) wipes the walk, so the stairs have to be walked.
//     Melted = the flake is gone, nothing else is lost: catch another. It all saves and survives a reload.
//  5. At the door: Camp Cocoa visited + every Underground room from the Den down walked in one go → the door opens (A.snowBelow plays it).
// Also here (the world side of the chapter): the grey-frost patches of the Stillness (Act III until it is beaten), your own designed flake falling
// now and then (catch it), the kettle-steam trail and the Keeper's apron. Hooks: wraps A.snowDealer.tick / .draw and A.snowFestival.things (no edits).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, TS = 48;
const D = () => A.snowBelowData, ART = () => A.snowBelowArt, UI = () => A.snowBelowUI;
const C = () => A.snowDealer && A.snowDealer.api && A.snowDealer.api();
// W.wb is only created once you have stood at the Lowest Stair (or by admin): an old save that never got there is never touched
let EMPTY = null;
const S = force => { const c = C(); if (!c) return null; const W = c.W; if (!W.wb) { const vk = W.ug && W.ug.vk; if (!force && !(vk && (vk.door | 0) >= 1)) { if (!EMPTY) EMPTY = {v:1, desC:{}, empty:1}; return EMPTY; } W.wb = {v:1}; } const s = W.wb; s.desC = s.desC || {}; return s; };
const PEAK = {x:130*TS + 24 + 80, y:22*TS + 24 - 30}, CAMP = {x:50*TS, y:86*TS};
const heavy = () => ((Date.now()/1000) % 150) < 95;
const inPeak = p => p.x >= 100*TS && p.y < 22*TS;
const inCamp = p => Math.hypot(p.x - CAMP.x, p.y - CAMP.y) < 8*TS;
const raidOn = () => { const c = C(), R = c && c.raids && c.raids(); return !!(R && R.run && R.run()); };
const keepRoom = () => { const c = C(); if (!c) return null; const W = c.W; return W.ins && W.ins.id == 'keep' ? ((W.cin && W.cin.at) || 'ent') : W.ins ? '#' + W.ins.id : null; };
// how warm each castle / Underground room is for a flake (per second; minus = it cools). Anything else in the keep: 0. Other buildings: 1.5.
const ROOMHEAT = {throne:1, banquet:1.6, ballroom:1.2, music:.8, cocoa:3, boiler:4.2, laundry:2, cold:-3, cstair:-.4, vaultpass:-.4, ugden:1.2, ugstair:-.3, mksq:1.5, mkalley:1.2, mknook:1.4, wbhearth:0};
// ---------- the walk ----------
let rooms = null, chain = null;   /* set by A.snowBelow.place: the room registry (k → {par}) and the Den → Lowest Stair chain */
const setRooms = R => { rooms = R; chain = []; let k = 'vkdoor'; const seen = {}; while (k && R[k] && !seen[k]) { seen[k] = 1; chain.push(k); if (k == 'ugden') break; k = R[k].par; } if (chain[chain.length - 1] != 'ugden') chain = null; };
const isUG = k => !!(rooms && rooms[k] && rooms[k].fl == 'B2');
const adj = (a, b) => { if (!rooms || !rooms[a] || !rooms[b]) return false; const pa = rooms[a].par, pb = rooms[b].par; return pa == b || pb == a || (pa && pa == pb); };
const walked = () => { const s = S(), cr = s && s.carry; if (!cr || !chain) return false; return chain.every(k => (cr.walk || []).includes(k)); };
const carrying = () => { const s = S(); return !!(s && s.carry && s.carry.seed != null); };
const canOpen = () => { const s = S(); return !!(s && carrying() && s.carry.camp && walked()); };
const whyNot = () => { const s = S(); if (!carrying()) return null; if (!s.carry.camp) return 'The flake shivers against the glass. It has never been through Camp Cocoa. The note said: all the way down. Through the camp, behind the throne, every stair.'; if (!walked()) return D().CARRY.walk; return null; };
// ---------- state ----------
let lastRoom = undefined, lastHp = null, saveT = 0, heatNow = 0, msgCD = 0, desF = null, desT = 90, trail = [], quietSaid = {}, carryMsgT = 0;
const melt = (s, n) => { const cr = s.carry; cr.melt = Math.max(0, Math.min(100, cr.melt + n)); if (cr.melt >= 100) { s.carry = null; s.melts = (s.melts | 0) + 1; C().save(); C().say(D().CARRY.melted, 6); A.sfx && A.sfx('bad'); } };
const buff = k => { const s = S(); return !!(s && s.buff && s.buff.k == k && s.buff.until > Date.now()); };
const tick = (dt, X) => { const c = C(), s = S(); if (!c || !s || !X || !X.p) return; const p = X.p; if (UI() && UI().active()) { lastHp = p.hp; return; }
  const room = keepRoom();
  if (room !== lastRoom) { if (carrying() && room && !room.startsWith('#')) { const cr = s.carry; cr.walk = cr.walk || []; if (isUG(room)) { if (lastRoom && isUG(lastRoom) && !adj(lastRoom, room)) cr.walk = []; if (!cr.walk.includes(room)) cr.walk.push(room); } } lastRoom = room; }
  if (carrying()) { const cr = s.carry; let h; if (raidOn()) h = 0; else if (room == null) { h = inCamp(p) ? 3 : -.8; if (inCamp(p) && !cr.camp) { cr.camp = 1; c.save(); } const fx = c.W.fx; if (fx && fx.heat > 0) h += fx.heat*8; } else if (room.startsWith('#')) h = 1.5; else h = ROOMHEAT[room] != null ? ROOMHEAT[room] : (rooms && rooms[room] && rooms[room].fl == 'WB' ? -1 : 0);
    if (h > 0) { const mates = (X.mates || []).filter(m => !m.ko && Math.hypot(m.x - p.x, m.y - p.y) < 110).length; if (mates) { h *= mates >= 2 ? .45 : .6; if (!s.shadeSaid) { s.shadeSaid = 1; c.say(D().CARRY.shade, 4); } } h *= 1 + .15*(cr.cracks | 0); if (buff('melt')) h *= .5; }
    heatNow = h; melt(s, h*dt);
    if (lastHp != null && p.hp < lastHp - .01 && !X.dead()) { if (s.carry) { s.carry.cracks = Math.min(6, (s.carry.cracks | 0) + 1); melt(s, 6); if (s.carry && msgCD <= 0) { c.say(D().CARRY.hit, 3); msgCD = 6; } } }
    saveT += dt; if (saveT > 10) { saveT = 0; c.save(); } }
  lastHp = p.hp; if (msgCD > 0) msgCD -= dt; if (carryMsgT > 0) carryMsgT -= dt;
  // your own flake, now and then, in the open Kingdom
  if (s.des && room == null && !raidOn()) { if (!desF) { desT -= dt*(buff('flake') ? 2 : 1); if (desT <= 0) { desT = 150 + Math.random()*120; desF = {x:p.x + (Math.random() < .5 ? -1 : 1)*(160 + Math.random()*120), y:p.y - 260, t:0}; } } else { desF.t += dt; desF.y += 24*dt; desF.x += Math.sin(desF.t*1.3)*20*dt; if (Math.hypot(desF.x - p.x, desF.y - p.y) < 44) { const day = new Date().toDateString(); s.desC[day] = (s.desC[day] | 0) + 1; s.desN = (s.desN | 0) + 1; if (s.desC[day] <= 10) c.money.add('flakes', D().PAY.flake.flakes); c.save(); c.say('You catch your own flake. It is exactly the one you drew. (' + s.desN + ' caught' + (s.desC[day] <= 10 ? ' · +' + D().PAY.flake.flakes + ' snowflakes' : '') + ')', 4); A.tone && A.tone(880, .2, 'sine', .04); desF = null; } else if (desF.t > 16) desF = null; } }
  // the grey frost: say so once per patch when you walk into it
  if (greyOn() && room == null && !raidOn()) for (const q of GREY) { const x = q[0]*TS, y = q[1]*TS; if (Math.hypot(p.x - x, (p.y - y)/.62) < q[2] && !quietSaid[q.join()]) { quietSaid[q.join()] = 1; c.say('It is very quiet here. No snow falls on this patch. The colours have gone out of it. Something far below is holding its breath.', 5); } }
  if (s.wear && s.wear.trail && room == null) { const mv = Math.hypot(p.vx || 0, p.vy || 0) > 20 || (trail.length && Math.hypot(trail[trail.length - 1].x - p.x, trail[trail.length - 1].y - p.y) > 14); if (mv) trail.push({x:p.x + (Math.random() - .5)*10, y:p.y + 6, t:0}); } for (const q of trail) q.t += dt; trail = trail.filter(q => q.t < 1.2).slice(-30); };
// ---------- the grey frost (Act III, until the Stillness is beaten) ----------
const GREY = [[58, 79, 150], [22, 58, 170], [72, 60, 160], [46, 37, 150], [88, 40, 140], [34, 104, 170], [62, 112, 160], [104, 88, 150], [118, 46, 140]];
const greyOn = () => { const s = S(); return !!(s && !s.won && (s.greyF != null ? s.greyF : (s.act >= 3))); };
// ---------- the world things: the jar at the top of Storm Peak ----------
const things = (L, W) => { const s = S(); if (!s || !s.note || carrying()) return; L.push({x:PEAK.x, y:PEAK.y, n:s.jar ? (heavy() ? 'Hold up the jar' : 'Wait for the snow') : 'The top of Storm Peak', f:() => useJar()}); };
const useJar = () => { const s = S(), c = C(); if (!s.jar) return c.say(D().CARRY.noJar, 5); if (carrying()) return; if (!heavy()) return c.say(D().CARRY.light + ' (Heavy again in about ' + Math.ceil(150 - ((Date.now()/1000) % 150)) + ' s.)', 4);
  UI().catchGame(() => 1 + Math.floor(Math.random()*2e9), r => { if (!r || r.seed == null) return; s.carry = {seed:r.seed, melt:0, cracks:0, camp:0, walk:[], t:Date.now()}; s.caught = (s.caught | 0) + 1; c.save(); c.say(D().CARRY.catch, 7);
    if (c.W.mau && !s.mauSaid) { s.mauSaid = 1; setTimeout(() => c.talk(D().CARRY.mau), 400); } }); };
// ---------- drawing (screen space, after the world) ----------
const draw = (g, VW, VH, X) => { const s = S(), c = C(); if (!s || !X || !X.p || !X.cam) return; const room = keepRoom(), cam = X.cam, art = ART(), t = performance.now()/1000;
  if (room == null && !raidOn()) {
    if (greyOn()) for (const q of GREY) { const x = q[0]*TS - cam.x, y = q[1]*TS - cam.y; if (x < -q[2] - 20 || y < -q[2] || x > VW + q[2] || y > VH + q[2]) continue; art.greyPatch(g, x, y, q[2], t); }
    if (s.note && !carrying() && inPeak(X.p) && heavy()) { g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 90; i++) { const x = (i*137.5 + t*(40 + i % 5*12)) % VW, y = (i*61.3 + t*(90 + (i % 7)*14)) % 620; g.beginPath(); g.arc(x, y, 1.4 + (i % 3), 0, TAU); g.fill(); } }
    if (desF) { const x = desF.x - cam.x, y = desF.y - cam.y; g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill(); art.myFlake(g, x, y, 24, s.des, '#ffffff', desF.t*.4); }
    for (const q of trail) { const k = 1 - q.t/1.2; g.fillStyle = 'rgba(245,240,235,' + (k*.5).toFixed(2) + ')'; g.beginPath(); g.arc(q.x - cam.x, q.y - cam.y - q.t*26, 5 + q.t*12, 0, TAU); g.fill(); }
    if (s.wear && s.wear.apron) { const x = X.p.x - cam.x, y = X.p.y - cam.y; g.save(); g.translate(x, y - 6); g.beginPath(); g.moveTo(-7, -8); g.lineTo(7, -8); g.quadraticCurveTo(8, 4, 5, 7); g.quadraticCurveTo(0, 9, -5, 7); g.quadraticCurveTo(-8, 4, -7, -8); g.closePath(); g.fillStyle = '#6a4a8a'; g.fill(); art.ol(g, 1.6); g.stroke(); g.strokeStyle = 'rgba(255,240,220,.4)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-5, -4 + i*4); g.lineTo(5, -4 + i*4); g.stroke(); } g.restore(); } }
  if (carrying() && !raidOn()) { const cr = s.carry, x = 18, y = 214; UI().rr(g, x, y, 200, 62, 12); g.fillStyle = 'rgba(20,24,40,.72)'; g.fill(); g.strokeStyle = '#221E1F'; g.lineWidth = 2; g.stroke(); art.jar(g, x + 26, y + 52, 1.1, cr.melt/100, cr.cracks, cr.seed, t);
    UI().txt(g, 'A perfect flake', x + 52, y + 20, 13, '#ffffff', 'left', 140, 800); const k = cr.melt/100; UI().rr(g, x + 52, y + 30, 136, 10, 5); g.fillStyle = 'rgba(255,255,255,.15)'; g.fill(); UI().rr(g, x + 52, y + 30, Math.max(10, 136*k), 10, 5); g.fillStyle = k > .7 ? '#ff6a4a' : k > .4 ? '#ffb347' : '#9fd4ee'; g.fill();
    UI().txt(g, heatNow > .2 ? 'Warm here! Keep moving.' : heatNow < -.1 ? 'Cold. Good.' : 'Melt ' + Math.round(cr.melt) + '%', x + 52, y + 54, 11, heatNow > .2 ? '#ffb347' : '#cfe3f5', 'left', 140, 700); } };
// ---------- hooks (no edits to other files: wrap their per-frame calls) ----------
const HOOK = A.snowBelowHooks = A.snowBelowHooks || {tick:[], draw:[]};
const install = () => { const DL = A.snowDealer; if (!DL || DL._wb) return !!(DL && DL._wb); const t0 = DL.tick, d0 = DL.draw; DL.tick = (dt, X) => { t0(dt, X); for (const f of HOOK.tick) { try { f(dt, X); } catch (e) { console.error('[warm below] tick', e); } } }; DL.draw = (g, VW, VH, X) => { d0(g, VW, VH, X); for (const f of HOOK.draw) { try { f(g, VW, VH, X); } catch (e) { console.error('[warm below] draw', e); } } }; DL._wb = 1;
  const F = A.snowFestival; if (F && !F._wb) { const th = F.things; F.things = (L, W) => { th(L, W); try { things(L, W); if (A.snowBelow && A.snowBelow.worldThings) A.snowBelow.worldThings(L, W); } catch (e) { console.error('[warm below] things', e); } }; F._wb = 1; } return true; };
HOOK.tick.push(tick); HOOK.draw.push(draw);
if (!install()) { let n = 0; const iv = setInterval(() => { if (install() || ++n > 120) clearInterval(iv); }, 500); }
A.snowBelowKey = {S, setRooms, chain:() => chain, walked, carrying, canOpen, whyNot, heavy, PEAK, GREY, greyOn, useJar, inPeak, ROOMHEAT, buff, things,
  adm:{give:() => { const s = S(true); s.note = 1; s.jar = 1; s.carry = {seed:1 + Math.floor(Math.random()*2e9), melt:0, cracks:0, camp:0, walk:[], t:Date.now()}; C().save(); return true; }, skip:() => { const s = S(true); if (!s.carry) A.snowBelowKey.adm.give(); s.carry.camp = 1; s.carry.walk = (chain || []).slice(); C().save(); return true; },
    melt:n => { const s = S(); if (s.carry) melt(s, n); return s.carry ? s.carry.melt : null; }, state:() => { const s = S(); return s ? JSON.parse(JSON.stringify({note:s.note, jar:s.jar, carry:s.carry, melts:s.melts, caught:s.caught, heat:heatNow, walked:walked(), chain})) : null; }, heat:() => heatNow, hit:() => { lastHp = (lastHp || 0) + 99; }}};
})();
