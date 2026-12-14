// Wilderland Arcade · COG HOLLOW business (cog-business.js, 31o, Stage 4 of Jonah's Dec 10 brief): contracts, research, stats, achievements, the leaderboard.
// CONTRACTS (Marlo's board): "Deliver 40 gears in 6 minutes". Three offers sized to what your factory makes now (about 3 minutes of its output),
//   three DAILY contracts (new every day, bigger, until midnight), and after every 10 contracts a LAND GRANT (deliver a big order, get the cheapest plot
//   you do not own for free). One contract at a time. Things count when they are SOLD at the Truck Dock. Running out of time costs nothing.
//   Rewards: coins (about 2.5x what the things sell for) and RESEARCH POINTS.
// RESEARCH (Professor Quill's tree): 12 upgrades bought with research points (contracts, plus 1 point for every 5,000 coins earned from now on):
//   Oiled Belts, Deep Gatherers, Quick Hands, Bigger Chests, Long Tunnels, Steam Turbines, Repair Bots, Sharp Bargains, Blueprint Table, Hyper Belts,
//   Master Craft (Mk VI) and Contract Office (rewards +50%).
// STATS: made / used / sold a minute for every item, power, the best seller. ACHIEVEMENTS: 16, kept in Cog Hollow and shown in Stats (they give no
//   tickets: Cog Hollow has none). LEADERBOARD 'cog': your best coins a minute (posted when it improves, at most every 30 s).
// Saved: G.ct (contracts), G.rp, G.rsd (research done), G.rpBase, G.ach, G.bestRate, G.posted.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, Gx = () => CX.K.G;
  const fmtN = n => Math.floor(n).toLocaleString('en-US');
  // ---------- research ----------
  const RES = [
    {id:'oil', n:'Oiled Belts', d:'Every belt runs 15% faster.', rp:3, need:[]},
    {id:'deep', n:'Deep Gatherers', d:'Gatherers dig 20% faster.', rp:3, need:[]},
    {id:'blue', n:'Blueprint Table', d:'Copy part of your factory (C) and stamp it again (V).', rp:4, need:[]},
    {id:'hands', n:'Quick Hands', d:'Picker Arms swing 30% faster.', rp:4, need:['oil']},
    {id:'bigchest', n:'Bigger Chests', d:'Storage Chests hold 400.', rp:4, need:['oil']},
    {id:'longtun', n:'Long Tunnels', d:'Tunnels reach 8 tiles under.', rp:5, need:['oil']},
    {id:'turbine', n:'Steam Turbines', d:'Boilers make 45 power instead of 30.', rp:6, need:['deep']},
    {id:'bots', n:'Repair Bots', d:'Worn machines fix themselves after 20 seconds.', rp:8, need:['deep']},
    {id:'bargain', n:'Sharp Bargains', d:'Everything sells for 5% more.', rp:8, need:['blue']},
    {id:'office', n:'Contract Office', d:'Contract rewards +50%.', rp:10, need:['bargain']},
    {id:'hyper', n:'Hyper Belts', d:'Express Belts can become Hyper Belts (3x).', rp:12, need:['hands', 'longtun']},
    {id:'master', n:'Master Craft', d:'Machines can go to Mk VI.', rp:16, need:['turbine', 'bots']},
    {id:'endless', n:'Endless Chests', d:'Every Storage Chest holds as much as you like: no limit, for all chests, forever.', rp:50, need:[]},
    {id:'super', n:'Super Assemblers', d:'Every machine that makes something (Smelters, Gear Presses, Wire Mills, Assemblers, Processing and Crafts machines) works 3x as fast. Gatherers and power are not changed.', rp:100, need:[]}];   /* 32q (Jonah: "super assemblers research … 3x faster", answered: every machine, 100 research points) */   /* 32k (Jonah: "make all chests endless in the research tab as an upgrade", 50 research points) */
  CX.RES = RES;
  CX.rs = id => { const G = Gx(); return !!(G && G.rsd && G.rsd.includes(id)); };
  CX.research = id => { const G = Gx(), r = RES.find(q => q.id == id); if (!r) return 'No such research'; G.rsd = G.rsd || []; if (G.rsd.includes(id)) return 'Already done'; if (!r.need.every(CX.rs)) return 'Research ' + r.need.map(q => RES.find(z => z.id == q).n).join(' and ') + ' first';
    if ((G.rp || 0) < r.rp) return 'Needs ' + r.rp + ' research points'; G.rp -= r.rp; G.rsd.push(id); K().save(); if (K().toolBar) K().toolBar(); return ''; };
  const sp0 = CX.spd; CX.spd = b => (sp0 ? sp0(b) : 1)*(b.t == 'gath' && CX.rs('deep') ? 1.2 : 1);
  const sp1 = CX.spd; CX.spd = b => (sp1 ? sp1(b) : 1)*(CX.rs('super') && b.t != 'gath' && K().BD[b.t] && K().BD[b.t].rec ? 3 : 1);   /* 32q: Super Assemblers */
  const se0 = CX.sell; CX.sell = k => (se0 ? se0(k) : 1)*(CX.rs('bargain') ? 1.05 : 1);
  // ---------- stats: a snapshot every 10 s, rates over the last minute ----------
  let snaps = [], snapT = 0;
  const snap = () => { const G = Gx(); return {t:K().now(), made:{...G.made}, sold:{...G.sold}, earned:G.earned || 0}; };
  CX.rates = () => { if (snaps.length < 2) return {}; const a = snaps[0], b = snaps[snaps.length - 1], m = (b.t - a.t)/60 || 1, out = {};
    for (const k of Object.keys(K().IT)) { const md = ((b.made[k] || 0) - (a.made[k] || 0))/m, sd = ((b.sold[k] || 0) - (a.sold[k] || 0))/m; if (md || sd) out[k] = {made:md, sold:sd, used:Math.max(0, md - sd)}; } return out; };
  // ---------- contracts ----------
  const madeKinds = G => Object.keys(K().IT).filter(k => (G.made[k] || 0) > 0 || ((G.sold[k] || 0) > 0));
  const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const seeded = s => { let h = 0; for (const ch of s) h = (h*31 + ch.charCodeAt(0)) | 0; return () => { h = (h*1103515245 + 12345) | 0; return ((h >>> 0) % 100000)/100000; }; };
  const mkOffer = (k, n, mins, mul, kind) => { const v = K().IT[k].v; return {id:kind + ':' + k + ':' + n + ':' + Math.round(Math.random()*1e6), k, n, mins, pay:Math.round(n*v*2.5*mul), rp:Math.max(1, Math.round((1 + Math.floor(v/40))*mul)), kind}; };
  const sizeFor = (k, rates, mins) => { const r = rates[k] ? rates[k].sold + rates[k].made*.5 : 0; return Math.max(10, Math.min(2000, Math.round((r || 4)*mins/2/5)*5)); };
  const refresh = (force) => { const G = Gx(), C = G.ct = G.ct || {done:0}; const kinds = madeKinds(G).filter(k => k != 'slag'), rates = CX.rates();
    if (force || !C.offers || !C.offers.length || K().now() - (C.offT || 0) > 600) { const mix = kinds.sort(() => Math.random() - .5), pick = mix.length ? [0, 1, 2].map(i => mix[i % mix.length]) : [];   /* always three orders (kinds repeat while you make only a few) */ C.offers = (pick.length ? pick : ['iron_ore']).map(k => mkOffer(k, sizeFor(k, rates, 6), 6, 1, 'job')); C.offT = K().now(); }
    if (C.day != dayKey()) { C.day = dayKey(); C.dDone = []; const R = seeded(C.day), pool = kinds.length ? kinds : ['iron_ore']; const st = Math.floor(R()*pool.length); C.daily = [0, 1, 2].map(i => { const k = pool.slice().sort()[(st + i) % pool.length]; return mkOffer(k, sizeFor(k, rates, 45)*2, 0, 4, 'daily'); }).map((o, i) => ({...o, id:'daily:' + C.day + ':' + i})); }
    const unowned = (CX.PLOTS || []).filter(p => !(G.plots || ['home']).includes(p.id)); C.grant = (C.done || 0) >= 10*((C.grants || 0) + 1) && unowned.length ? (C.grant && C.grant.kind == 'grant' ? C.grant : {...mkOffer(kinds[kinds.length - 1] || 'iron_ore', 200, 30, 1, 'grant'), pay:0, rp:3, plot:unowned[0].id}) : null; };
  CX.ctRefresh = refresh;
  CX.ctTake = id => { const G = Gx(), C = G.ct; if (C.active) return 'Finish your contract first (one at a time)'; const o = [...(C.offers || []), ...(C.daily || []), ...(C.grant ? [C.grant] : [])].find(q => q.id == id); if (!o) return 'That offer has gone';
    if (o.kind == 'daily' && (C.dDone || []).includes(o.id)) return 'Done today already'; const now = Date.now(); C.active = {...o, base:G.sold[o.k] || 0, start:now, until:o.kind == 'daily' ? new Date(new Date().setHours(24, 0, 0, 0)).getTime() : now + o.mins*60000}; if (o.kind == 'job') C.offers = C.offers.filter(q => q.id != id); K().save(); return ''; };
  CX.ctDrop = () => { const C = Gx().ct; if (C) C.active = null; };
  CX.ctProgress = () => { const G = Gx(), a = G.ct && G.ct.active; if (!a) return null; return {got:Math.min(a.n, (G.sold[a.k] || 0) - a.base), n:a.n, left:Math.max(0, a.until - Date.now())}; };
  const ctTick = () => { const G = Gx(), C = G.ct; if (!C || !C.active) return; const a = C.active, p = CX.ctProgress();
    if (p.got >= a.n) { const mul = (CX.rs('office') ? 1.5 : 1)*(CX.ctMul ? CX.ctMul() : 1), pay = Math.round(a.pay*mul); G.coins += pay; G.rp = (G.rp || 0) + Math.round(a.rp*(CX.ctRp ? CX.ctRp() : 1)); C.done = (C.done || 0) + 1; if (a.kind == 'daily') { C.dDone = (C.dDone || []).concat(a.id); C.dailyN = (C.dailyN || 0) + 1; }
      if (a.kind == 'grant' && a.plot) { G.plots = (G.plots || ['home']).concat(a.plot); C.grants = (C.grants || 0) + 1; C.grant = null; if (CX.cam) CX.cam.fit = 1; K().layout(); }
      C.active = null; K().say('Contract done! +' + fmtN(pay) + ' coins, +' + a.rp + ' research' + (a.kind == 'grant' ? ' and new land' : ''), 4); K().save(); refresh(); return; }
    if (p.left <= 0) { C.active = null; K().say('The contract ran out of time (nothing lost): pick another on the board', 3); refresh(); } };
  // ---------- achievements (kept in Cog Hollow; no tickets) ----------
  const ACH = [
    ['c1', 'First Order', 'Finish a contract', G => (G.ct && G.ct.done || 0) >= 1], ['c10', 'Trusted Supplier', 'Finish 10 contracts', G => (G.ct && G.ct.done || 0) >= 10], ['c50', 'Marlo\'s Favourite', 'Finish 50 contracts', G => (G.ct && G.ct.done || 0) >= 50],
    ['daily', 'Every Day', 'Finish a daily contract', G => (G.ct && G.ct.dailyN || 0) >= 1], ['r1', 'Curious', 'Finish a research', G => (G.rsd || []).length >= 1], ['rall', 'Professor\'s Pride', 'Finish all 12 research', G => (G.rsd || []).length >= RES.length],
    ['bp', 'Copy That', 'Stamp a blueprint', G => (G.bpStamps || 0) >= 1], ['m1k', 'Busy Hollow', 'Earn 1,000 coins a minute', G => (G.bestRate || 0) >= 1000], ['m10k', 'Factory Town', 'Earn 10,000 coins a minute', G => (G.bestRate || 0) >= 10000],
    ['auto', 'It Moves!', 'Build an automaton', G => (G.made.automaton || 0) >= 1], ['land', 'Landowner', 'Own all four plots', G => (G.plots || []).length >= 4], ['big', 'Sprawl', 'Have 150 buildings', G => Object.keys(G.b).length >= 150],
    ['mk5', 'Polished', 'Get a machine to Mk V', G => Object.values(G.b).some(b => (b.mk || 1) >= 5 && b.t != 'belt')], ['pow', 'Full Steam', 'Make 300 power', G => G.pw && G.pw.s >= 300],
    ['fix', 'Handy', 'Fix 25 worn machines', G => (G.fixed || 0) >= 25], ['q', 'Story Done', 'Finish every quest', G => CX.Q && (G.q || 0) >= CX.Q.length]];
  CX.ACH = ACH;
  const achTick = () => { const G = Gx(); G.ach = G.ach || {}; for (const [id, n, , ok] of ACH) if (!G.ach[id] && ok(G)) { G.ach[id] = Date.now(); K().say('Achievement: ' + n, 4); } };
  // ---------- the leaderboard: best coins a minute ----------
  let postT = 0;
  const board = () => { const G = Gx(), r = Math.floor((K().rateNow() + (CX.lv ? CX.lv.parkedRate() : 0))*60);   /* 33g: the Board counts every level added together (Jonah's pick) */ if (r > (G.bestRate || 0)) G.bestRate = r; if (K().now() < postT) return; postT = K().now() + 30;
    try { const C = window.WLCloud, api = K().api, u = api && api.user && api.user(); if (C && C.postScore && u && (G.bestRate || 0) > (G.posted || 0)) { const s = G.bestRate; C.postScore('cog', {u, s}, 5e6).then(() => { G.posted = s; }).catch(() => {}); } } catch (e) {} };
  // ---------- each frame (from the quest tick, which runs every frame) ----------
  let rpT = 0;
  CX.biz = dt => { const G = Gx(); snapT -= dt; if (snapT <= 0) { snapT = 10; snaps.push(snap()); while (snaps.length > 7) snaps.shift(); }
    rpT -= dt; if (rpT <= 0) { rpT = 1; if (G.rpBase == null) G.rpBase = G.earned || 0; const per = CX.rpPer ? CX.rpPer() : 5000, due = Math.floor(((G.earned || 0) - G.rpBase)/per); if (due > 0) { G.rp = (G.rp || 0) + due; G.rpBase += due*per; }   /* 33j: 1 point per 2,000 coins (cog-research2.js) */ ctTick(); achTick(); board(); } };
  // 32d: CX.biz is called straight from the main loop (cog-hollow.js) every frame; it used to ride on the quest tick, which only runs after the starter goals, so a full contract could sit at 180/180 forever
  // ---------- cards ----------
  const row = (el, kids, st) => { const r = el('div', Object.assign({display:'flex', alignItems:'center', gap:'6px', padding:'5px 0', borderBottom:'1px solid #c8c0b0', flexWrap:'wrap'}, st || {})); r.append(...kids); return r; };
  const mins = ms => { const s = Math.ceil(ms/1000); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); };
  CX.openContracts = () => { refresh(); CX.panel('Contracts (Marlo)', 'contracts', (c, el) => { const G = Gx(), C = G.ct, again = () => CX.openContracts();
    c.append(el('p', {margin:'4px 0', fontSize:'13px'}, 'Deliver things to the Truck Dock (they count when sold; selling a Storage Chest counts too). Coins and research points; running out of time costs nothing. Done: ' + (C.done || 0) + ' · research points: ' + (G.rp || 0)));
    const p = CX.ctProgress(); if (p) { const a = C.active; c.append(row(el, [CX.icon(a.k, 26), el('b', {flex:'1'}, 'NOW: ' + p.got + ' / ' + a.n + ' ' + K().IT[a.k].n + ' · ' + mins(p.left) + ' left'), (() => { const b = CX.btn('Give up', () => { CX.ctDrop(); again(); }, {background:'#fff'}); b.dataset.ctDrop = '1'; return b; })()], {background:'#D5F367', padding:'6px'})); }
    const offer = (o, lab) => { const done = o.kind == 'daily' && (C.dDone || []).includes(o.id), b = CX.btn(done ? 'Done today' : 'Take it', () => { const w = CX.ctTake(o.id); if (w) K().say(w); again(); }, {background:done || C.active ? '#e0dccb' : '#D5F367'}); b.dataset.ct = o.id; b.disabled = done;
      c.append(row(el, [CX.icon(o.k, 26), el('span', {flex:'1', minWidth:'150px'}, lab + o.n + ' ' + K().IT[o.k].n + (o.mins ? ' in ' + o.mins + ' min' : ' by midnight') + ' · ' + (o.plot ? 'FREE LAND: ' + CX.PLOTS.find(q => q.id == o.plot).n : fmtN(o.pay*(CX.rs('office') ? 1.5 : 1)*(CX.ctMul ? CX.ctMul() : 1)) + ' coins') + ' + ' + Math.round(o.rp*(CX.ctRp ? CX.ctRp() : 1)) + ' research'), b])); };
    c.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, 'Orders')); (C.offers || []).forEach(o => offer(o, ''));
    c.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, 'Today\'s big orders (new every day)')); (C.daily || []).forEach(o => offer(o, 'DAILY: '));
    if (C.grant) { c.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'6px'}, 'Land Grant')); offer(C.grant, 'GRANT: '); } }); };
  CX.openResearch = () => CX.panel('Research (Professor Quill)', 'research', (c, el) => { const G = Gx(); c.append(el('p', {margin:'4px 0', fontSize:'13px'}, 'Research points: ' + (G.rp || 0) + '. You get them from contracts, and 1 for every 5,000 coins you earn.'));
    for (const r of RES) { const done = CX.rs(r.id), can = r.need.every(CX.rs), b = CX.btn(done ? 'Done' : r.rp + ' points', () => { const w = CX.research(r.id); K().say(w || r.n + ' researched!', 2.5); CX.openResearch(); }, {background:done ? '#e0dccb' : can && (G.rp || 0) >= r.rp ? '#D5F367' : '#fff'}); b.dataset.rs = r.id; b.disabled = done;
      const t = el('span', {flex:'1', minWidth:'160px', opacity:can || done ? '1' : '.55'}); t.append(el('b', null, r.n), el('span', null, ': ' + r.d + (can || done ? '' : ' (needs ' + r.need.map(q => RES.find(z => z.id == q).n).join(', ') + ')'))); c.append(row(el, [t, b])); } });
  CX.openStats = () => CX.panel('Stats', 'stats', (c, el) => { const G = Gx(); G.statSeen = 1; const R = CX.rates(), k = K(); const best = Object.entries(R).sort((a, b) => b[1].sold*k.IT[b[0]].v - a[1].sold*k.IT[a[0]].v)[0];
    c.append(el('p', {margin:'4px 0'}, 'Earning ' + fmtN(k.rateNow()*60) + ' coins a minute (best ' + fmtN(G.bestRate || 0) + ') · power ' + Math.round(G.pw ? G.pw.d : 0) + ' of ' + Math.round(G.pw ? G.pw.s : 0) + (best ? ' · best seller: ' + k.IT[best[0]].n : '')));
    const head = row(el, [el('b', {flex:'1'}, 'A minute'), el('b', {width:'50px'}, 'made'), el('b', {width:'50px'}, 'used'), el('b', {width:'50px'}, 'sold')]); c.append(head);
    const ks = Object.keys(R); if (!ks.length) c.append(el('p', {fontSize:'13px'}, 'Numbers appear after the factory has run for 20 seconds.'));
    for (const q of ks) c.append(row(el, [CX.icon(q, 20), el('span', {flex:'1'}, k.IT[q].n), el('span', {width:'50px'}, String(Math.round(R[q].made))), el('span', {width:'50px'}, String(Math.round(R[q].used))), el('span', {width:'50px'}, String(Math.round(R[q].sold)))]));
    c.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif', marginTop:'8px'}, 'Achievements ' + Object.keys(G.ach || {}).length + ' / ' + ACH.length));
    for (const [id, n, d] of ACH) c.append(row(el, [el('span', {flex:'1', opacity:(G.ach || {})[id] ? '1' : '.5'}, ((G.ach || {})[id] ? '★ ' : '☆ ') + n + ': ' + d)])); });
  CX.openBoard = () => CX.panel('Leaderboard', 'board', (c, el) => { const G = Gx(); c.append(el('p', {margin:'4px 0'}, 'Best coins a minute. Yours: ' + fmtN(G.bestRate || 0) + '.')); const lb = el('div', {fontSize:'13px'}, 'Loading...'); c.append(lb);
    try { const C = window.WLCloud; if (C && C.top) C.top('cog', 10).then(rows => { lb.textContent = ''; if (!rows.length) lb.textContent = 'No scores yet: be the first!'; rows.forEach((r, i) => lb.append(el('div', {padding:'3px 0'}, (i + 1) + '. ' + r.u + ': ' + fmtN(r.s)))); }).catch(() => { lb.textContent = 'Sign in to the arcade to see and join the board.'; }); else lb.textContent = 'Sign in to the arcade to see and join the board.'; } catch (e) { lb.textContent = 'The board is not available right now.'; } });
  // the buttons, under the view buttons
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(); snaps = [snap()]; snapT = 10; const box = k.el('div', {display:'flex', gap:'4px', flexWrap:'wrap'}); box.dataset.biz = '1';   /* joins the view buttons' bar (cog-land.js) */
    const mk = (txt, on, id) => { const b = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#F9BF01', color:'#121313', cursor:'pointer'}, txt); b.dataset.b = id; b.onclick = () => { on(); b.blur(); }; box.append(b); };
    mk('Contracts', CX.openContracts, 'contracts'); mk('Research', CX.openResearch, 'research'); mk('Stats', CX.openStats, 'stats'); mk('Board', CX.openBoard, 'board'); if (CX.btnBar && CX.btnBar.prepend) CX.btnBar.prepend(box); else (CX.btnBar || k.ov).append(box); k.layout(); };
  const ld = CX.loaded; CX.loaded = G => { if (ld) ld(G); G.ct = G.ct || {done:0}; G.rsd = G.rsd || []; G.ach = G.ach || {}; if (G.rpBase == null) G.rpBase = G.earned || 0; };
})();
