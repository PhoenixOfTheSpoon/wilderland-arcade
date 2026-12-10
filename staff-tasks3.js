// Wilderland Arcade · STAFF TASKS, stage 3 (staff-tasks3.js, build 29a). Brief: specs/briefs/staff-tasks-big-build.txt.
// MILESTONES: lifetime staff badges, shown in the panel only (a chat badge waits for Jonah's word). 500 tickets each, once.
//   7 / 30 / 100 days on duty · 25 new players welcomed · every quiz category passed · first live event helped · 10 / 50 ACCEPTED flags
//   (the flag ones stay locked until stage 4, when the owner or a senior can mark a flag as correct: only accepted flags will count).
// THE LADDER: the 12 ranks drawn as three rows of badges (helpers, moderators, the admin line) with "you are here" and ticks.
// Saved in the profile next to the other staff records: gdata.staffT._ms = {paid:{}, wel:[uids], cats:[categories], ev:0|1}. Days on duty: _dw.dn.
(function () {
'use strict';
const W = window.WLStaff, S = W && W.STT; if (!S || S.milestones) return;
const MS = [
  {k:'d7', n:'One Week', d:'7 days on duty', need:7, src:'days', glyph:'7'},
  {k:'d30', n:'One Month', d:'30 days on duty', need:30, src:'days', glyph:'30'},
  {k:'d100', n:'Hundred Days', d:'100 days on duty', need:100, src:'days', glyph:'100'},
  {k:'wel25', n:'Warm Welcome', d:'25 new players welcomed', need:25, src:'wel', glyph:'heart'},
  {k:'quiz6', n:'Scholar', d:'Pass a quiz in all 6 categories', need:6, src:'cats', glyph:'book'},
  {k:'ev1', n:'Event Hand', d:'Be on duty during a live event', need:1, src:'ev', glyph:'star'},
  {k:'fl10', n:'Sharp Eye', d:'10 flags the owner or a senior marked correct', need:10, src:'fl', glyph:'flag', locked:1},
  {k:'fl50', n:'Keen Eye', d:'50 flags marked correct', need:50, src:'fl', glyph:'flag', locked:1}];
const PAY = 500, CATS = ['fair', 'chat', 'priv', 'rep', 'guide', 'mentor'];
const ms = all => { const m = all._ms = all._ms && typeof all._ms == 'object' ? all._ms : {}; m.paid = m.paid || {}; m.wel = Array.isArray(m.wel) ? m.wel : []; m.cats = Array.isArray(m.cats) ? m.cats : []; return m; };
const dn = all => { const dw = all._dw || {}; return Math.max(dw.dn | 0, Array.isArray(dw.days) ? dw.days.length : 0); };
const have = (all, t) => { const m = ms(all); if (t.src == 'days') return dn(all); if (t.src == 'wel') return m.wel.length; if (t.src == 'cats') return m.cats.length; if (t.src == 'ev') return m.ev ? 1 : 0; if (t.src == 'fl') return m.fl | 0; return 0; };
// counting: called by staff-tasks.js note() with the whole record. Pays any milestone just reached. Returns true when something changed.
const catOf = id => { for (const r of Object.values(S.RT || {})) { const t = r.find(x => x.k == 'qz:' + id); if (t) return t.cat; } return ''; };
const msNote = (all, kind, v) => { const m = ms(all), before = JSON.stringify(m);
  if (kind == 'welcome' && v && !m.wel.includes(String(v))) { m.wel.push(String(v)); if (m.wel.length > 500) m.wel.splice(0, m.wel.length - 500); }
  if (kind == 'rq') { const c = catOf(String(v)); (c == 'senior' ? ['fair', 'rep', 'priv', 'mentor'] : c ? [c] : []).forEach(x => { if (!m.cats.includes(x)) m.cats.push(x); }); }
  if (kind == 'qweek' || kind == 'qday') { if (!m.cats.includes('fair')) m.cats.push('fair'); } if (kind == 'help' && !m.cats.includes('guide')) m.cats.push('guide');
  if (kind == 'event') m.ev = 1;
  if (kind == 'fa') { const n = Math.max(0, v | 0), d = n - (m.flSeen | 0); if (d > 0) { m.fl = (m.fl | 0) + d; const rank = W.myRank && W.myRank(); if (rank && all[rank]) all[rank].fa = (all[rank].fa | 0) + d; } m.flSeen = Math.max(m.flSeen | 0, n); }   // 29b: flags marked correct (new ones count at the rank you hold now)
  MS.forEach(t => { if ((t.locked && !S.faLive) || m.paid[t.k] || have(all, t) < t.need) return; m.paid[t.k] = 1; try { S._pay && S._pay(PAY, 'STAFF MILESTONE · ' + t.n.toUpperCase() + ' · +' + (window.WLTF ? window.WLTF.LAB(PAY) : PAY + ' TICKETS')); } catch (e) {} });
  return JSON.stringify(m) != before; };
// ---------- art: bold even outlines with round ends, flat muted warm colours, one or two accents ----------
const COL = {days:'#D9A441', wel:'#C8507F', cats:'#7FA88B', ev:'#E6B84A', fl:'#8FA6C8'};
const glyph = g => g == 'heart' ? '<path d="M32 42 C22 35 18 30 18 26 C18 22 21 20 24 20 C27 20 30 22 32 25 C34 22 37 20 40 20 C43 20 46 22 46 26 C46 30 42 35 32 42 Z" fill="#fff" stroke="#121313" stroke-width="2.5" stroke-linejoin="round"/>'
  : g == 'book' ? '<path d="M18 22 L31 25 L31 41 L18 38 Z M46 22 L33 25 L33 41 L46 38 Z" fill="#fff" stroke="#121313" stroke-width="2.5" stroke-linejoin="round"/>'
  : g == 'star' ? '<path d="M32 18 L35.5 27 L45 27.5 L37.5 33.5 L40 43 L32 37.5 L24 43 L26.5 33.5 L19 27.5 L28.5 27 Z" fill="#fff" stroke="#121313" stroke-width="2.5" stroke-linejoin="round"/>'
  : g == 'flag' ? '<path d="M24 44 L24 19 M24 20 L42 22 L36 28 L42 34 L24 33" fill="#fff" stroke="#121313" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
  : '<text x="32" y="' + (g.length > 2 ? 36 : 37) + '" text-anchor="middle" font-size="' + (g.length > 2 ? 12 : 15) + '" font-weight="900" fill="#121313" font-family="inherit">' + g + '</text>';
const medal = (t, on, size) => { const c = on ? COL[t.src] || '#D9A441' : '#e6e1d0', line = on ? '#121313' : '#b9b2a0', w = document.createElement('div'), s = size || 56;
  w.innerHTML = '<svg viewBox="0 0 64 64" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M22 4 L28 18 M42 4 L36 18" stroke="' + line + '" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="19" fill="' + c + '" stroke="' + line + '" stroke-width="3.5"/>' + (on ? glyph(t.glyph) : '<g opacity=".35">' + glyph(t.glyph) + '</g>') + '</svg>'; return w.firstChild; };
const milestones = (card, ctx, all) => { const el = ctx.el, m = ms(all), shelf = el('div', {style:{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(92px, 1fr))', gap:'8px'}});
  MS.forEach(t => { const h = Math.min(t.need, have(all, t)), on = !!m.paid[t.k]; const b = el('div', {'data-ms':t.k, style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'2px', textAlign:'center', padding:'6px 4px', borderRadius:'12px', background:on ? '#fff' : 'transparent'}}, medal(t, on, 52),
      el('b', {style:{fontSize:'12px', color:on ? '#015640' : '#8a8a8a'}}, t.n), el('div', {cls:'wls-note', style:{fontSize:'11px', lineHeight:'1.25'}}, (t.locked && !S.faLive) ? t.d + ' · coming soon' : on ? t.d : h + ' of ' + t.need + ' · ' + t.d)); shelf.append(b); });
  card.append(el('div', {cls:'stt-card'}, el('div', {cls:'wls-sec', style:{margin:'0'}}, 'MILESTONES · ' + (window.WLTF ? window.WLTF.lab(PAY) : PAY + ' tickets') + ' each, shown here only'), shelf)); };
// the ladder: three rows of badges joined by a line
const ladder = (ctx, mine) => { const el = ctx.el, R = W.RANKS || [], i = R.findIndex(r => r[0] == mine), rows = [['Helpers', R.filter(r => r[2] == 'h')], ['Moderators', R.filter(r => r[2] == 'm')], ['Admin line', R.filter(r => r[2] == 'a' || r[2] == 'g')]].map(([n, l]) => [n, l, R.indexOf(l[0])]),   /* 30r: groups by line, Event Helper sits outside the ladder */ box = el('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});
  rows.forEach(([name, list, off]) => { const row = el('div', {style:{position:'relative', display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:'2px', alignItems:'start'}});
    row.append(el('div', {style:{position:'absolute', left:'8.3%', right:(8.3 + (6 - list.length) * 16.67) + '%', top:'17px', height:'4px', borderRadius:'4px', background:'#e6e1d0'}}));
    list.forEach((r, k) => { const idx = off + k, here = idx == i, done = idx < i, b = S.badge ? S.badge(r[0], 34) : el('span'); if (!done && !here) b.style.opacity = '.4';
      row.append(el('div', {'data-lad':r[0], style:{position:'relative', display:'flex', flexDirection:'column', alignItems:'center', textAlign:'center', gap:'1px'}}, el('div', {style:{borderRadius:'50%', padding:'2px', background:here ? '#D5F367' : '#fff', boxShadow:here ? '0 0 0 3px #015640' : 'none', display:'flex'}}, b),
        el('div', {style:{fontSize:'10px', fontWeight:'800', lineHeight:'1.15', color:here ? '#015640' : done ? '#3d6b55' : '#8a8a8a'}}, (done ? '✓ ' : '') + r[1]), here ? el('div', {style:{fontSize:'9px', fontWeight:'900', color:'#AB2372', letterSpacing:'.04em'}}, 'YOU ARE HERE') : null)); });
    box.append(el('div', {cls:'wls-note', style:{fontWeight:'800', margin:'2px 0 0'}}, name), row); });
  return box; };
Object.assign(S, {milestones, msNote, ladder, MS, _msHave:have});
// 29b: listen to my own count of flags marked correct (works once Jonah publishes the 29b rules; before that the old flag counting stays)
let faOn = false; const faListen = () => { if (faOn) return; const C = window.WLCloud; if (!C || !C.staffX || !C.staffX.myFlagOk || !W.isStaff || !W.isStaff()) return; faOn = true; try { C.staffX.myFlagOk(d => { if (!d) return; S.faLive = true; S.note('fa', d.n | 0); }); } catch (e) {} };
S.faListen = faListen; faListen();
// pay anything an old record already earned (days on duty), now that this file is here
try { if (W._api && W.isStaff && W.isStaff()) S.note('rankinit'); } catch (e) {}
})();
