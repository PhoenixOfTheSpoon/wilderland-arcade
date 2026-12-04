// Wilderland Arcade · Snow Kingdom · JOURNAL PLUS (23w, snow-journal-plus.js)
// 1. CARTOGRAPHERS' JOBS in the quest lists: the Frontier journal (8) gets a "Cartographers' jobs" section (every camp you have started, its
//    next step, "buy the map" when the jobs are done; finished maps under "finished"), and the J journal's Frontier rows include them too.
//    "Track" puts the job on your arrow and compass like any Frontier quest.
// 2. THE PERFECT SNOWFLAKE in the regular J journal (only once you have the Last Keeper's note: it stays secret before that), with its next
//    step, and after the door opens, the Warm Below's current goal. Track it: the arrow points at Storm Peak / Camp Cocoa while it needs them.
// No edits to snow-fquests.js or snow-cartographers.js: this wraps A.snowCarto and A.snowFQ.init (both called by snow-world.js at start-up).
// Save: W.fr.xT = {id:'cq:<region>' | 'wb', qt} (the extra track; it stops when you track anything else or pick the main story).
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
const JOBN = {survey:'Plant the 3 survey flags (walk to each flag post, press E)', apprentice:'Find the lost apprentice', page:'Win back the lost map page from the monsters', view:'Sketch the map from the viewpoint', ruins:'Read the ruin stones in the right order'};
let CART = null, CC = null, FQo = null, FC = null;
const hookCarto = () => { const c0 = A.snowCarto; if (!c0 || c0._jp) return !!(c0 && c0._jp); A.snowCarto = C => { const r = c0(C); CART = r; CC = C; return r; }; A.snowCarto._jp = 1; return true; };
// ---------- the cartographer jobs ----------
const cqList = () => { if (!CART || !CC) return []; const W = CC.W, F = W.fr || {}, cq = F.cq || {}, FR = CC.FR, out = [];
  for (const id of Object.keys(cq)) { const s = cq[id], m = FR.MARKS.find(q => q.id == id); if (!m) continue; let c = null; try { c = CART.camp(id); } catch (e) {} if (!c) continue;
    const started = s.done || s.i > 0 || s.s > 0; if (!started) continue; const j = s.done ? null : c.jobs[s.i] || null;
    const goal = s.done ? 'Map bought' : !j ? 'All jobs done: buy the map of ' + m.n + ' from ' + c.name : s.s >= 100 ? 'Go back to ' + c.name + ' (job done)' : JOBN[j] + ' (job ' + (s.i + 1) + ' of ' + c.jobs.length + ')';
    out.push({id:'cq:' + id, rid:id, n:'The map of ' + m.n, who:c.name, where:m.n, g:goal, done:!!s.done, c, s, j}); } return out; };
const TS = () => (CC && CC.TS) || 48;
const cqTarget = id => { const L = cqList().find(q => q.id == id); if (!L || L.done) return null; const c = L.c, s = L.s, j = L.j, t = TS(); let q = c.at;
  if (j && s.s > 0 && s.s < 100) { if (j == 'survey') { const k = [0, 1, 2].find(k2 => !(s.s & (2 << k2))); q = c.pts.survey[k == null ? 0 : k]; } else q = (c.pts[j] || [c.at])[0]; }
  return {x:(q.x + .5)*t, y:(q.y + .5)*t, n:'📗'}; };
// ---------- the perfect snowflake / the Warm Below ----------
const wbState = W => { const s = W && W.wb; if (!s || !s.note) return null; const K = A.snowBelowKey, D = A.snowBelowData;
  if (!s.open) { if (!s.jar) return {g:'Get the cold jar from the plain wooden box in the Round Treasury (down in the Underground).', step:1};
    if (!s.carry) return {g:'Go to the top of Storm Peak and hold up the jar while the snow comes down hard (heavy for about 95 of every 150 seconds). Catch the one perfect flake.', step:2, at:'peak'};
    const c = s.carry; if (!c.camp) return {g:'Carry it down out of the mountains and through Camp Cocoa. Keep it cold (melt ' + Math.round(c.melt) + '%). Snowy waystones are fine.', step:3, at:'camp'};
    return {g:'Into the castle, behind the throne, then WALK every Underground stair down to the Lowest Stair and the crown door (melt ' + Math.round(c.melt) + '%). A waystone jump inside the Underground means walking the stairs again.', step:4}; }
  const act = s.act | 0, DI = D ? D.DIST : [], next = DI.find(q => (s.d && (s.d[q.k] | 0)) < 4);
  const g = act <= 2 ? (next ? 'Act II: restore ' + next.n + ' (talk to Tansy by the hearth).' : 'Act II: talk to Tansy.') : act == 3 ? 'Act III: push the Stillness back in every district (' + DI.filter(q => !(s.a3 || {})[q.k]).length + ' left).' : act == 4 ? 'Act IV: bring the kept things down from the Long Gallery (' + (6 - Object.keys(s.ret || {}).length) + ' left).' : act == 5 ? 'Act V: face the Stillness in the Great Kitchen.' : act == 6 ? 'Talk to Tansy.' : !s.niche ? 'Talk to Tansy: one more thing to show you.' : 'Done. Rounds, the Kitchen, the Foundry and the Chimney Climb are waiting.';
  return {g, step:5, done:act >= 7 && !!s.niche}; };
const PEAK = () => A.snowBelowKey && A.snowBelowKey.PEAK, CAMP = () => ({x:50*TS(), y:86*TS()});
const wbTarget = W => { const st = wbState(W); if (!st || !st.at) return null; const a = st.at == 'peak' ? PEAK() : CAMP(); return a ? {x:a.x, y:a.y, n:'📗'} : null; };
// 24s: the cartographer jobs in the regular Journal too (Jonah: 'catagropher quests don't show up so I can't track them')
const cqRows = W => { const F = W.fr = W.fr || {v:1}, L = cqList(), x = F.xT && F.pin ? F.xT.id : null;
  if (!L.length) return CART ? [{e:'▤', n:'Cartographers', d:'No map job yet. Talk to a cartographer at a tent in the Frontier ("!") to take one; it shows up here to track.', btn:'', ok:false, fn:() => {}}] : [];
  return L.filter(q => !q.done).map(q => { const tr = x == q.id; return {e:'▤', n:(tr ? '📍 ' : '') + q.n + ' · ' + q.who, d:q.g, btn:tr ? 'Tracking' : 'Track', ok:!tr, fn:() => { F.xT = {id:q.id, qt:F.qt || null}; F.pin = 1; W.sqTrack = null; if (FC) FC.save(); else if (CC && CC.save) CC.save(); A.sfx && A.sfx('blip'); }}; }); };
A.snowJournalExtra = W => { const st = wbState(W); if (!st) return cqRows(W); const F = W.fr = W.fr || {v:1}, tr = F.xT && F.xT.id == 'wb' && F.pin;
  return [{e:'◆', n:(tr ? '📍 ' : '') + (st.step <= 4 ? 'The Perfect Snowflake · the Last Keeper' : 'The Warm Below · Tansy'), d:(st.step <= 4 ? 'Step ' + st.step + ' of 4: ' : '') + st.g, btn:st.done ? 'Done' : st.at ? (tr ? 'Tracking' : 'Track') : '', ok:!st.done && !!st.at && !tr,
    fn:() => { if (!st.at || !FQo) return; F.xT = {id:'wb', qt:F.qt || null}; F.pin = 1; W.sqTrack = null; if (FC) FC.save(); A.sfx && A.sfx('blip'); }}, ...cqRows(W)]; };
// ---------- wrap the Frontier quest object ----------
const myTrack = () => { if (!FC) return null; const F = FC.W.fr || {}; if (!F.xT || !F.pin || (F.qt || null) != (F.xT.qt || null)) return null; return F.xT; };
const patchFQ = (r, C) => { FQo = r; FC = C; const W = C.W;
  const p0 = r.pinned, g0 = r.pinGoal, t0 = r.target, b0 = r.brief, tr0 = r.track, o0 = r.open, k0 = r.key;
  r.pinned = () => { const x = myTrack(); if (x) return x.id == 'wb' ? wbTarget(W) : cqTarget(x.id); return p0(); };
  r.target = () => { const x = myTrack(); if (x) return x.id == 'wb' ? wbTarget(W) : cqTarget(x.id); return t0(); };
  r.pinGoal = () => { const x = myTrack(); if (x) { if (x.id == 'wb') { const st = wbState(W); return st ? 'The Perfect Snowflake: ' + st.g : ''; } const L = cqList().find(q => q.id == x.id); return L && !L.done ? L.n + ': ' + L.g : ''; } return g0(); };
  r.brief = () => { const x = myTrack(); return [...b0(), ...cqList().filter(q => !q.done).map(q => ({id:q.id, n:q.n, who:q.who, e:'🗺', where:q.where, g:q.g, tracked:!!(x && x.id == q.id)}))]; };
  r.track = id => { if (typeof id == 'string' && id.startsWith('cq:')) { const F = W.fr; F.xT = {id, qt:F.qt || null}; F.pin = 1; C.save(); return true; } return tr0(id); };
  // the Frontier journal (8): add a "Cartographers' jobs" section to the same panel (its rows are built when it draws)
  r.open = () => { const op = C.openPanel; C.openPanel = fn => op(() => { const out = fn(); try { const L = cqList(), x = myTrack(), on = L.filter(q => !q.done), dn = L.filter(q => q.done);
      const fin = out.rows.some(q => /^🔖 Showing: finished|Showing: finished/.test(q.n)), mid = out.rows.some(q => /Showing: in progress/.test(q.n));
      const pick = fin ? dn : on, sec = []; let at = out.rows.findIndex(q => !/^(🌍|🔖|🔎|⭐)$/.test(q.e)); if (at < 0) at = out.rows.length; if (pick.length || !fin) sec.push({e:'', n:'━━ CARTOGRAPHERS’ JOBS (' + pick.length + ') ━━', d:pick.length ? '' : (mid ? 'None in progress.' : 'Talk to the cartographer by any Frontier region stone to start one.'), btn:'', ok:false, fn:() => {}},
        ...pick.map(q => ({e:q.done ? '✅' : '🗺', n:(x && x.id == q.id ? '📍 ' : '') + q.n + ' · ' + q.who, d:q.where + ' · ' + (q.done ? 'finished: you have this map' : 'NEXT: ' + q.g), btn:q.done ? '' : x && x.id == q.id ? 'Tracked' : 'Track', ok:!q.done && !(x && x.id == q.id), fn:() => { const F = W.fr; F.xT = {id:q.id, qt:F.qt || null}; F.pin = 1; C.save(); A.sfx && A.sfx('blip'); }})));
      if (sec.length) { if (at < out.rows.length) sec.push({e:'', n:'━━ FRONTIER QUESTS ━━', d:'', btn:'', ok:false, fn:() => {}}); out.rows.splice(at, 0, ...sec); }
      out.sub = (out.sub || '') + ' · ' + on.length + ' cartographer job' + (on.length == 1 ? '' : 's') + ' in progress'; } catch (e) { console.error('[journal+] carto rows', e); } return out; }); try { o0(); } finally { C.openPanel = op; } };
  r.key = k => { if (k == '8') { if (C.panelOpen()) C.closePanel(); else r.open(); return true; } return k0(k); };
  r.cq = () => cqList(); };
const hookFQ = () => { const Q = A.snowFQ; if (!Q || !Q.init || Q._jp) return !!(Q && Q._jp); const i0 = Q.init; Q.init = C => { const r = i0(C); try { patchFQ(r, C); } catch (e) { console.error('[journal+]', e); } return r; }; Q._jp = 1; return true; };
if (!hookCarto()) setTimeout(hookCarto, 0); if (!hookFQ()) setTimeout(hookFQ, 0);
A.snowJournalPlus = {cqList, cqTarget, wbState, myTrack, fq:() => FQo, marks:() => (CC && CC.FR && CC.FR.MARKS) || []};
})();
