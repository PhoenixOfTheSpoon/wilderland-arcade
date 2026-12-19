// GOALS (23v) — "a free arcade wins because there is always a next goal worth chasing". window.WLGoals
// 1. NEXT UP: the goals you are closest to, each with a bar (next Rebirth, next Prestige, next song, the dailies, the stamp card, an unplayed
//    cabinet, the nearest achievement, the next ticket milestone).
// 2. THREE DAILIES: Easy is the arcade's old daily challenge (unchanged: same game, same target, +100). Medium and Hard are two more cabinets
//    (×1.5 and ×2.5 their target) paying a slice of your next Rebirth. A STAMP CARD: a stamp for any day with a daily done (gold if all
//    three); a full card of 7 pays a bonus. Missing days never takes anything away: the card just waits.
// 3. LAST QUARTER: once per cabinet per day you can put your "last quarter" on a run. Beat your best on it and that run pays ×3. If not,
//    the run still pays as normal; the quarter is just spent for that cabinet today. Free, and nothing is ever lost.
// 4. READABLE MILESTONES: tickets as "x digits · next milestone 10^N" with a bar, so 2.70e299 still says how far there is to go.
// Save: P.goals = {lq:{d, id} armed, lqUsed:{d, ids}, dl:{d, m, h} (medium/hard done today), st:{n, gold, cards, d, gd}, paid:{d, m, h}}.
// Hooks in the shell (3 lines): render data `goals` (the lobby box), finish() → onFinish, CORE list. Admins (admin mode) earn nothing, as everywhere.
(function () { 'use strict';
const G = window.WLGoals = {}; let S = null, X = null;   /* S = the shell, X = {GAMES, dailyIdx, today, fmtN, achNear} */
const fmt = n => (X && X.fmtN) ? X.fmtN(n) : String(Math.round(n));
const today = () => X.today();
const need = P => window.WLP ? window.WLP.rebirthNeed(P) : 1e6;
const hashDay = salt => { let h = 7; for (const c of today() + salt) h = (h*31 + c.charCodeAt(0)) % 1000003; return h; };
const SKIP = ['idle', 'secrets', '2048', 'tictactoe', 'connect4', 'reaction', 'airhockey', 'pong', 'td'];   /* no plain "more points" score, or already special */
const gs = P => P.goals || {};
// 37z: the Prestige Tree (prestige-tree-batch9.js) may change these rules. Without its nodes every answer below is the old rule: a card of 7 stamps,
// a gold stamp only for all three dailies, no second stamp, a Last Quarter that misses is spent, a matched best is not a new best, nothing put on by itself.
const WORD = {3:'Three', 4:'Four', 5:'Five', 6:'Six', 7:'Seven'};
const ptx = P => { let o = null; try { o = window.WLTreeB9 && window.WLTreeB9.goalFx ? window.WLTreeB9.goalFx(P) : null; } catch (e) { o = null; } o = o || {};
  let o2 = null; try { o2 = window.WLTreeB12 && window.WLTreeB12.goalFx ? window.WLTreeB12.goalFx(P) : null; } catch (e) { o2 = null; } o2 = o2 || {};   /* 38c: Prestige Tree batch 12. near = the Medium and Hard dailies are done this % below their target (Fair Target); make = the first stamp after missed days also stamps up to this many of them (Rain Check). Without the nodes: 0 and 0, the old rules */
  let o3 = null; try { o3 = window.WLTreeB16 && window.WLTreeB16.goalFx ? window.WLTreeB16.goalFx(P) : null; } catch (e) { o3 = null; } o3 = o3 || {};   /* 38g: Prestige Tree batch 16. full = asked on the line where a full card is paid (Card Prize: the card also leaves a free capsule at the Prize Counter). Without the node: null, the old rule */
  return {card:[3, 4, 5, 6].includes(o.card) ? o.card : 7, two:o.two === true, gold2:o.gold2 === true, back:Math.max(0, Math.min(10, o.back | 0)), tie:o.tie === true, auto:typeof o.auto == 'function' ? o.auto : null, near:[5, 10, 15, 20].includes(o2.near) ? o2.near : 0, make:[1, 2, 3].includes(o2.make) ? o2.make : 0, full:typeof o3.full == 'function' ? o3.full : null}; };
const dayGap = (a, b) => { const x = Date.parse(a), y = Date.parse(b); return /^\d{4}-\d\d-\d\d$/.test(a || '') && /^\d{4}-\d\d-\d\d$/.test(b || '') && isFinite(x) && isFinite(y) ? Math.round((y - x)/864e5) : 0; };   /* whole days from day a to day b (0 when either is not a day) */
const backUsed = P => { const q = gs(P), b = q.lqBack; return b && b.d == today() ? Math.max(0, b.n | 0) : 0; };
// ---------- the three dailies ----------
const dailies = P => { const GM = X.GAMES, e = GM[X.dailyIdx()], pool = GM.filter(g => !g.idle && !SKIP.includes(g.id) && g.id != e.id && g.target > 0).sort((a, b) => a.id.localeCompare(b.id));
  const m = pool[hashDay('m') % pool.length], rest = pool.filter(g => g.id != m.id), h = rest[hashDay('h') % rest.length], q = gs(P), dl = q.dl && q.dl.d == today() ? q.dl : {};
  const n = need(P), easyDone = !!(P.daily && P.daily.date == today() && P.daily.done), nr = (100 - ptx(P).near)/100;   /* 38c Fair Target: 1 without the node */
  return [{k:'e', tier:'Easy', g:e, target:e.target, done:easyDone, pay:100},
    {k:'m', tier:'Medium', g:m, target:Math.max(1, Math.ceil(m.target*1.5*nr - 1e-9)), done:!!dl.m, pay:Math.max(300, Math.round(n*.005))},
    {k:'h', tier:'Hard', g:h, target:Math.max(1, Math.ceil(h.target*2.5*nr - 1e-9)), done:!!dl.h, pay:Math.max(800, Math.round(n*.015))}]; };
const cardPay = (P, gold) => Math.max(5000, Math.round(need(P)*(.05 + .02*gold)));
// 38g: the line that pays a full card, in one place (G.onFinish and G.cardTick). st is changed in place; the bonus is returned. `more` gets what the
// Prestige Tree's Card Prize adds to the save (a list of waiting capsules inside P.petFind), checked here: only known ticket capsules, 10 at most.
const CAPK = ['basic', 'deluxe', 'cosmic', 'royal'];
const fillCard = (P, st, fx, lines, more) => { const CN = fx.card, pay = cardPay(P, st.gold); st.cards++; st.n = CN == 7 && !fx.two && !fx.make ? 0 : Math.max(0, st.n - CN);   /* a shorter card keeps the stamps that are over */ st.gold = 0; lines.push('STAMP CARD FULL · +' + fmt(pay));
  if (fx.full) { try { const ex = fx.full({...P, ...more}); const pf = ex && ex.petFind; if (pf && typeof pf == 'object' && Array.isArray(pf.k) && pf.k.length <= 10 && pf.k.every(k => CAPK.includes(k)) && typeof ex.line == 'string') { more.petFind = pf; lines.push(ex.line); } } catch (e) {} }
  return pay; };
// ---------- milestones ----------
const NAMES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
const milestone = t => { t = Math.max(0, +t || 0); if (t >= Number.MAX_VALUE) return {label:'1.80e308: the most a computer can count', pct:100, digits:309, next:null};
  const lg = t >= 1 ? Math.log10(t) : 0, nx = Math.floor(lg) + 1, name = nx % 3 == 0 && NAMES[nx/3] ? ' (one ' + NAMES[nx/3] + ')' : '';
  return {label:'10^' + nx + name, pct:Math.min(99.9, (lg - Math.floor(lg))*100), digits:Math.floor(lg) + 1, next:nx}; };
// ---------- next up ----------
const nextUp = P => { const CN = ptx(P).card, L = [], rb = P.rebirths || 0, fr = Math.min(.999, (P.tickets || 0)/need(P)), push = (n, d, pct, act) => L.push({n, d, pct:Math.max(0, Math.min(100, pct)), act});
  push('Rebirth ' + (rb + 1), fmt(P.tickets || 0) + ' / ' + fmt(need(P)) + ' tickets', fr*100, 'rebirth');
  const pr = Math.floor(rb/10); push('Prestige ' + (pr + 1), 'Rebirth ' + (rb % 10) + ' of 10' + (pr ? ' (you are Prestige ' + pr + ')' : ''), ((rb % 10) + fr)/10*100, 'rebirth');
  const M = window.WLMusic, ns = M && M.nextSong && M.nextSong(); if (ns) push('Song: ' + ns.n, rb + ' / ' + ns.need + ' rebirths', (rb + fr - (ns.prev || 0))/Math.max(1e-9, ns.need - (ns.prev || 0))*100, 'song');
  const D3 = dailies(P), dn = D3.filter(d => d.done).length; if (dn < 3) push('Today’s dailies', dn + ' of 3 done · next: ' + D3.find(d => !d.done).g.title, dn/3*100, 'daily');
  const st = gs(P).st || {}; push('Stamp card', (st.n | 0) + ' of ' + CN + ' stamps' + ((st.gold | 0) ? ' (' + st.gold + ' gold)' : '') + ' · full card pays ' + fmt(cardPay(P, st.gold | 0)), (st.n | 0)/CN*100, 'daily');
  const unp = X.GAMES.filter(g => g.id != 'secrets' && !(P.played || {})[g.id]); if (unp.length) push('Unplayed: ' + unp[0].title, unp.length + ' cabinet' + (unp.length > 1 ? 's' : '') + ' you have never played', (X.GAMES.length - unp.length)/X.GAMES.length*100, 'play:' + unp[0].id);
  const a = (X.achNear && X.achNear()[0]); if (a) push('Achievement: ' + a.name.replace(/^\S+\s/, ''), a.prog, a.pct, 'ach');
  const ms = milestone(P.tickets); if (ms.next) push('Ticket milestone: ' + ms.label, ms.digits + ' digits now', ms.pct, 'rebirth');
  const lq = lqState(P); if (lq.armed) push('Last Quarter on ' + lq.armed.title, 'beat ' + fmt((P.best || {})[lq.armed.id] || 0) + ' for ×3', 50, 'play:' + lq.armed.id);
  return L.sort((x, y) => y.pct - x.pct); };
// ---------- last quarter ----------
const lqState = P => { const q = gs(P), d = today(), used = q.lqUsed && q.lqUsed.d == d ? q.lqUsed.ids : [], armed = q.lq && q.lq.d == d ? X.GAMES.find(g => g.id == q.lq.id) : null; return {used, armed}; };
const arm = id => { const P = S.P, g = X.GAMES.find(x => x.id == id), {used} = lqState(P); if (!g || used.includes(id) || !((P.best || {})[id] > 0)) return; S.setP({goals:{...gs(P), lq:{d:today(), id}}}); S.toast('LAST QUARTER ON ' + g.title.toUpperCase() + ' · BEAT ' + fmt(P.best[id]) + ' FOR ×3', true); render(); };
// ---------- the hook from the shell's finish() (P = the save BEFORE this run's best score was written) ----------
G.onFinish = (P, id, score, tix, g, daily) => { if (!X) return null; const q = {...gs(P)}, lines = [], more = {}, d = today(), fx = ptx(P), CN = fx.card; let add = 0, mult = 1;
  // medium / hard dailies
  const D3 = dailies(P), dl = {...(q.dl && q.dl.d == d ? q.dl : {d})};
  for (const x of D3.slice(1)) if (x.g.id == id && !x.done && score >= x.target) { dl[x.k] = 1; add += x.pay; lines.push(x.tier.toUpperCase() + ' DAILY COMPLETE · +' + fmt(x.pay)); }
  q.dl = dl; const easy = !!(daily && daily.date == d && daily.done), n = (easy ? 1 : 0) + (dl.m ? 1 : 0) + (dl.h ? 1 : 0);
  // the stamp card
  const st = {n:0, gold:0, cards:0, ...(q.st || {})}; if (n >= 1 && st.d != d) { const miss = fx.make ? Math.max(0, Math.min(fx.make, dayGap(st.d, d) - 1)) : 0;   /* 38c Rain Check: days missed since the last stamp, up to the node's number */ st.d = d; st.n++; lines.push('DAILY STAMP ' + st.n + ' / ' + CN); if (miss > 0) { st.n += miss; lines.push('RAIN CHECK · ' + miss + ' MISSED DAY' + (miss > 1 ? 'S' : '') + ' STAMPED · ' + st.n + ' / ' + CN); } } if (n >= (fx.gold2 ? 2 : 3) && st.gd != d) { st.gd = d; st.gold++; lines.push(n >= 3 ? 'GOLD STAMP · ALL THREE DAILIES' : 'GOLD STAMP · TWO DAILIES'); }
  if (fx.two && n >= 3 && st.xd != d) { st.xd = d; st.n++; lines.push('SECOND STAMP · ALL THREE DAILIES · ' + st.n + ' / ' + CN); }   /* 37z Double Stamp: once a day */
  if (st.n >= CN) add += fillCard(P, st, fx, lines, more); q.st = st;
  // the last quarter
  // 37z: put on by itself (the tree's Ready Quarter, only when switched on), handed back after a miss (Quarter on a String, counted per day in
  // q.lqBack), a matched best counts (Photo Finish). A quarter is still spent for that cabinet the moment it pays.
  const armed = !!(q.lq && q.lq.d == d && q.lq.id == id), prev = (P.best || {})[id] || 0, u = q.lqUsed && q.lqUsed.d == d ? q.lqUsed : {d, ids:[]}; let auto = false;
  if (!armed && fx.auto && prev > 0 && id != 'idle' && id != 'secrets' && !u.ids.includes(id)) { try { auto = fx.auto(id) === true; } catch (e) { auto = false; } }
  if (armed || auto) { const win = score > prev || (fx.tie && score > 0 && score == prev), bk = q.lqBack && q.lqBack.d == d ? Math.max(0, q.lqBack.n | 0) : 0;
    if (win || bk >= fx.back) { q.lqUsed = {d, ids:[...u.ids, id]}; if (armed) q.lq = null;
      if (win) { mult = 3; lines.push(score > prev ? 'LAST QUARTER · NEW BEST · ×3' : 'LAST QUARTER · BEST MATCHED · ×3'); } else lines.push('LAST QUARTER SPENT · NO NEW BEST THIS TIME'); }
    else { q.lqBack = {d, n:bk + 1}; const left = fx.back - bk - 1; lines.push('LAST QUARTER HANDED BACK · NO NEW BEST · ' + (left > 0 ? left + ' MORE TODAY' : 'THE LAST ONE TODAY')); } }
  let t2 = tix*mult + add; if (!isFinite(t2) || t2 > Number.MAX_VALUE) t2 = Number.MAX_VALUE; setTimeout(render, 0);
  return {tix:t2, lines, patch:{goals:q, ...more}}; };
// 38g: the Prestige Tree's Card Clerk (prestige-tree-batch16.js) asks this once a second: a card that is full RIGHT NOW is paid without waiting for the
// next finished run (a card can be full between runs: a Rebirth's stamp, a shorter card just bought, stamps left over). null when it is not full.
// The same line as above pays it; nothing else of a run is touched. The caller adds tix to the tickets and saves the patch.
G.cardTick = P => { if (!X || !P) return null; const fx = ptx(P), q = {...gs(P)}, st = {n:0, gold:0, cards:0, ...(q.st || {})}; if (!(st.n >= fx.card)) return null; const lines = [], more = {}, pay = fillCard(P, st, fx, lines, more); q.st = st; setTimeout(render, 0); return {tix:pay, lines, patch:{goals:q, ...more}}; };
// ---------- the lobby box (render data) ----------
G.box = (shell, x) => { S = shell; X = x; const P = shell.P; try { const CN = ptx(P).card, D3 = dailies(P), st = gs(P).st || {}, top = nextUp(P).filter(q => q.pct < 100)[0];
  return {rows:D3.map(d => ({t:(d.done ? '✓ ' : '') + d.tier + ': ' + d.g.title, s:d.done ? 'done' : 'beat ' + fmt(d.target), c:d.done ? '#7fe08a' : '#EDE9D8'})), head:'TODAY · ' + D3.filter(d => d.done).length + ' / 3 DAILIES',
    stamps:'Stamp card ' + (st.n | 0) + ' / ' + CN + ((st.gold | 0) ? ' · ' + st.gold + ' gold' : ''), next:top ? 'NEXT UP: ' + top.n + ' · ' + Math.floor(top.pct) + '%' : '', open:() => G.open()}; }
  catch (e) { console.error('[goals] box', e); return {rows:[], head:'DAILY CHALLENGE', stamps:'', next:'', open:() => {}}; } };
// ---------- the panel ----------
const el = (t, a, ...k) => { const n = document.createElement(t); Object.entries(a || {}).forEach(([q, v]) => { if (q == 'style') Object.assign(n.style, v); else if (q == 'cls') n.className = v; else if (q.slice(0, 2) == 'on') n[q] = v; else n.setAttribute(q, v); }); k.flat().forEach(c => { if (c == null || c === false) return; n.appendChild(typeof c == 'object' ? c : document.createTextNode(String(c))); }); return n; };
const css = () => { if (document.getElementById('wlg-css')) return; const s = el('style', {id:'wlg-css'}); s.textContent = `
.wlg-ov{position:fixed;inset:0;background:rgba(8,8,10,.72);z-index:9000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 10px}
.wlg-card{background:#121313;color:#EDE9D8;border:3px solid #D5F367;border-radius:18px;max-width:720px;width:100%;padding:18px 18px 22px;font-family:'Uncut Sans','Inter',system-ui,sans-serif;box-sizing:border-box}.wlg-card button{font-family:inherit}
.wlg-h{display:flex;justify-content:space-between;align-items:center;gap:10px}.wlg-t{font-size:20px;font-weight:800;color:#fff}
.wlg-sec{font-size:12px;font-weight:800;letter-spacing:.12em;color:#D5F367;margin:18px 0 8px}.wlg-note{font-size:12px;color:#bdb9a8;margin:4px 0 8px;line-height:1.4}
.wlg-row{display:flex;align-items:center;gap:10px;background:#1d1f1f;border-radius:12px;padding:9px 12px;margin:6px 0}.wlg-row b{color:#fff}
.wlg-grow{flex:1;min-width:0}.wlg-sub{font-size:12px;color:#bdb9a8}.wlg-bar{height:8px;border-radius:4px;background:#333;overflow:hidden;margin-top:5px}.wlg-bar i{display:block;height:100%;background:linear-gradient(90deg,#64CDF5,#D5F367)}
.wlg-btn{border:2px solid #221E1F;border-radius:10px;padding:7px 12px;font-weight:800;font-size:13px;cursor:pointer;background:#F9BF01;color:#221E1F;font-family:inherit}.wlg-btn.alt{background:#2c2f2f;color:#EDE9D8;border-color:#444}.wlg-btn:disabled{opacity:.45;cursor:default}
.wlg-x{background:#2c2f2f;color:#EDE9D8;border:0;border-radius:10px;width:36px;height:36px;font-size:18px;font-weight:800;cursor:pointer}
.wlg-stamps{display:flex;gap:8px;margin:6px 0}.wlg-stamp{width:40px;height:40px;border-radius:50%;border:3px dashed #555;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px}
.wlg-stamp.on{border:3px solid #64CDF5;background:#1e3440;color:#64CDF5}.wlg-stamp.gold{border-color:#F9BF01;background:#3a3010;color:#F9BF01}
.wlg-grid{display:flex;flex-wrap:wrap;gap:6px;max-height:210px;overflow:auto}.wlg-chip{border:2px solid #444;background:#1d1f1f;color:#EDE9D8;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
.wlg-chip.on{border-color:#F9BF01;background:#3a3010;color:#F9BF01}.wlg-chip:disabled{opacity:.4;cursor:default}`; document.head.appendChild(s); };
let ov = null;
const render = () => { if (!ov || !S) return; const P = S.P, fx = ptx(P), CN = fx.card, card = ov.firstChild; card.innerHTML = ''; const lqGames = X.GAMES.filter(g => !['idle', 'secrets'].includes(g.id) && ((P.best || {})[g.id] > 0)); const D3 = dailies(P), st = gs(P).st || {}, lq = lqState(P), ms = milestone(P.tickets), play = id => () => { G.close(); S.open(id); };
  card.append(...[el('div', {cls:'wlg-h'}, el('div', {cls:'wlg-t'}, 'Today and next up'), el('button', {cls:'wlg-x', onclick:G.close, 'aria-label':'Close'}, '×')),
    el('div', {cls:'wlg-note'}, 'Playing here is free, so the only reason to come back is a goal worth chasing. Here are yours.'),
    el('div', {cls:'wlg-sec'}, 'NEXT UP'), ...nextUp(P).slice(0, 6).map(q => el('div', {cls:'wlg-row'}, el('div', {cls:'wlg-grow'}, el('b', null, q.n), el('div', {cls:'wlg-sub'}, q.d), el('div', {cls:'wlg-bar'}, el('i', {style:{width:q.pct.toFixed(1) + '%'}}))), el('div', {style:{fontWeight:800, color:'#D5F367', minWidth:'44px', textAlign:'right'}}, Math.floor(q.pct) + '%'),
      q.act.startsWith('play:') ? el('button', {cls:'wlg-btn', onclick:play(q.act.slice(5))}, 'Play') : null)),
    el('div', {cls:'wlg-sec'}, 'TODAY’S DAILIES'), ...D3.map(d => el('div', {cls:'wlg-row'}, el('div', {cls:'wlg-grow'}, el('b', null, d.tier + ': ' + d.g.title), el('div', {cls:'wlg-sub'}, 'Score ' + fmt(d.target) + ' or more · pays ' + fmt(d.pay) + ' tickets')),
      d.done ? el('div', {style:{fontWeight:800, color:'#7fe08a'}}, 'Done') : el('button', {cls:'wlg-btn', onclick:play(d.g.id)}, 'Play'))),
    el('div', {cls:'wlg-sec'}, 'STAMP CARD'), el('div', {cls:'wlg-note'}, 'A stamp for every day you clear a daily. Clear ' + (fx.gold2 ? 'two' : 'all three') + ' for a gold stamp. ' + WORD[CN] + ' stamps fill the card for a bonus (now ' + fmt(cardPay(P, st.gold | 0)) + ' tickets). Missing a day never takes a stamp away.'),
    el('div', {cls:'wlg-stamps'}, [0, 1, 2, 3, 4, 5, 6].slice(0, Math.max(CN, Math.min(7, st.n | 0))).map(i => el('div', {cls:'wlg-stamp' + (i < (st.n | 0) ? ' on' : '') + (i < (st.gold | 0) ? ' gold' : '')}, i < (st.n | 0) ? (i < (st.gold | 0) ? 'G' : '✓') : i + 1))), el('div', {cls:'wlg-sub'}, (st.cards | 0) + ' card' + ((st.cards | 0) == 1 ? '' : 's') + ' filled so far.'),
    el('div', {cls:'wlg-sec'}, 'LAST QUARTER'), el('div', {cls:'wlg-note'}, 'Old arcades made every run count because a quarter was on the line. Here it is free: once per cabinet per day, put your last quarter on a run. Beat your best on that run and it pays ×3. If you don’t, it pays as normal. Only cabinets you have a best score on.'),
    fx.back || fx.tie || fx.auto ? el('div', {cls:'wlg-sub', id:'wlg-pt', style:{margin:'0 0 8px'}}, 'Prestige Tree: ' + [fx.back ? 'a quarter that misses is handed back ' + fx.back + (fx.back == 1 ? ' time' : ' times') + ' a day (' + Math.max(0, fx.back - backUsed(P)) + ' left today)' : '', fx.tie ? 'matching your best counts' : '', fx.auto ? 'your quarter is put on for you on the cabinets your node names' : ''].filter(Boolean).join(' · ') + '.') : null,
    lq.armed ? el('div', {cls:'wlg-row'}, el('div', {cls:'wlg-grow'}, el('b', null, 'Armed: ' + lq.armed.title), el('div', {cls:'wlg-sub'}, 'Your next finished run there counts. Beat ' + fmt((P.best || {})[lq.armed.id] || 0) + '.')), el('button', {cls:'wlg-btn', onclick:play(lq.armed.id)}, 'Play')) : null,
    lqGames.length ? null : el('div', {cls:'wlg-sub'}, 'Finish a run on any cabinet first: then you can put your last quarter on it.'),
    el('div', {cls:'wlg-grid'}, lqGames.map(g => { const used = lq.used.includes(g.id), on = lq.armed && lq.armed.id == g.id; const b = el('button', {cls:'wlg-chip' + (on ? ' on' : ''), onclick:() => arm(g.id)}, g.title + (used ? ' (spent today)' : '')); if (used) b.disabled = true; return b; })),
    el('div', {cls:'wlg-sec'}, 'TICKET MILESTONES'), el('div', {cls:'wlg-row'}, el('div', {cls:'wlg-grow'}, el('b', null, fmt(P.tickets || 0) + ' tickets · ' + ms.digits + ' digit' + (ms.digits == 1 ? '' : 's')), el('div', {cls:'wlg-sub'}, ms.next ? 'Next milestone: ' + ms.label : ms.label), el('div', {cls:'wlg-bar'}, el('i', {style:{width:ms.pct.toFixed(1) + '%'}}))))].filter(Boolean)); };
G.open = () => { if (!S) return; css(); if (ov) G.close(); ov = el('div', {cls:'wlg-ov', onclick:e => { if (e.target === ov) G.close(); }}, el('div', {cls:'wlg-card'})); document.body.appendChild(ov); render(); };
G.close = () => { if (ov) { ov.remove(); ov = null; } };
G.dailies = P => dailies(P || S.P); G.nextUp = P => nextUp(P || S.P); G.milestone = milestone; G.arm = arm; G.lq = P => lqState(P || S.P); G.cardPay = cardPay; G.cardN = P => ptx(P || S.P).card;
})();
