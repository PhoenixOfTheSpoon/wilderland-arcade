// Wilderland Arcade · COG HOLLOW · THE BIG RESEARCH UPDATE (cog-research2.js, 33j). Jonah, Dec 14: "way more research" > more things, earn points
// faster, repeatable research with a cap ("at some point it has a cap like level 20"), all four kinds, about 100, and "refund research points based
// on coins to the new research points system". He confirmed: 1 point per 2,000 coins; caps mostly 5, a few 10 or 20; 5% a level for speed, 2% for prices.
//  - 24 REPEATABLE entries (REP), 158 levels in all. Saved: G.rl = {id: level}. CX.rl(id) = the level. Level L costs round(base x 1.25^(L-1)) points.
//  - POINTS: 1 for every 2,000 coins earned (it was 5,000; cog-business.js reads CX.rpPer()). ONE-TIME REFUND (G.rp2k): for the coins already counted
//    at the old rate (G.rpBase) you get the difference, G.rpBase x (1/2,000 - 1/5,000) points. Nothing already researched is touched.
//  - The Research panel has tabs: Classic (the 17 old entries, unchanged), Speed, Money, Levels, Power.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, Gx = () => K().G;
  const pc = (n, l) => '+' + n*l + '%';
  const REP = [
    {id:'belt2', tab:'Speed', n:'Greased Rollers', cap:20, base:4, d:l => 'Every belt runs ' + pc(5, l) + ' faster.'},
    {id:'gath2', tab:'Speed', n:'Sharper Picks', cap:10, base:4, d:l => 'Gatherers dig ' + pc(5, l) + ' faster.'},
    {id:'arm2', tab:'Speed', n:'Oiled Elbows', cap:5, base:4, d:l => 'Picker Arms swing ' + pc(5, l) + ' faster.'},
    {id:'smelt2', tab:'Speed', n:'Hotter Smelters', cap:5, base:5, d:l => 'Smelters work ' + pc(5, l) + ' faster.'},
    {id:'press2', tab:'Speed', n:'Stronger Presses', cap:5, base:5, d:l => 'Gear Presses and Wire Mills work ' + pc(5, l) + ' faster.'},
    {id:'asm2', tab:'Speed', n:'Nimble Assemblers', cap:5, base:6, d:l => 'Assemblers and Grand Assemblers work ' + pc(5, l) + ' faster.'},
    {id:'proc2', tab:'Speed', n:'Tuned Workshops', cap:5, base:6, d:l => 'Every other machine that makes something (Processing, Factory, Crafts) works ' + pc(5, l) + ' faster.'},
    {id:'sell2', tab:'Money', n:'Market Stall', cap:20, base:5, d:l => 'Everything sells for ' + pc(2, l) + ' more.'},
    {id:'ct2', tab:'Money', n:'Better Contracts', cap:5, base:5, d:l => 'Contracts pay ' + pc(10, l) + ' more coins.'},
    {id:'ctrp2', tab:'Money', n:'Curious Customers', cap:5, base:6, d:l => 'Contracts give ' + pc(20, l) + ' more research points.'},
    {id:'away2', tab:'Money', n:'Night Shift', cap:5, base:6, d:l => 'While you are away the factory earns ' + (50 + 6*l) + '% of its rate (it starts at 50%).'},
    {id:'awayt2', tab:'Money', n:'Long Nights', cap:5, base:6, d:l => 'Away pay counts for up to ' + (120 + 48*l) + ' minutes (it starts at 120).'},
    {id:'quest2', tab:'Money', n:'Generous Friends', cap:5, base:4, d:l => 'Quests pay ' + pc(10, l) + ' more.'},
    {id:'rp2', tab:'Money', n:'Bright Ideas', cap:5, base:8, d:l => 'Coins turn into research points ' + pc(5, l) + ' faster.'},
    {id:'hreach', tab:'Levels', n:'Wider Hearths', cap:3, base:8, d:l => 'Heaters warm ' + (4 + l) + ' tiles each way (they start at 4).'},
    {id:'hburn', tab:'Levels', n:'Slow Coals', cap:5, base:4, d:l => 'A coal lasts ' + pc(20, l) + ' longer in a Heater.'},
    {id:'land2', tab:'Levels', n:'Land Office', cap:5, base:5, d:l => 'Land in the new levels costs ' + 5*l + '% less.'},
    {id:'gate2', tab:'Levels', n:'Trail Maps', cap:5, base:5, d:l => 'Opening a new level costs ' + 5*l + '% less.'},
    {id:'park2', tab:'Levels', n:'Good Foremen', cap:5, base:8, d:l => 'Levels you are not in earn ' + pc(5, l) + ' more.'},
    {id:'link', tab:'Levels', n:'Supply Wagons', cap:5, base:10, d:l => 'Home supply has ' + (3 + l) + ' places (it starts with 3).'},
    {id:'tide2', tab:'Levels', n:'Tideforged Engines', cap:20, base:6, d:l => 'In The Sunken Works: machines and belts run ' + pc(20, l) + ' faster, and belts on flooded sand keep ' + 5*l + '% of their speed at high tide (they start stopped).'},   // 36k (Jonah Dec 17): first-guess cost
    {id:'linkcap', tab:'Levels', n:'Bigger Yard', cap:5, base:5, d:l => 'Home supply lets ' + (500 + 100*l) + ' of each kind wait in a level (it starts at 500).'},
    {id:'pw2', tab:'Power', n:'Bigger Flywheel', cap:10, base:4, d:l => '+' + 10*l + ' free power in every level.'},
    {id:'wear2', tab:'Power', n:'Hard-wearing Parts', cap:5, base:5, d:l => 'Machines take ' + pc(10, l) + ' longer to wear out.'},
    {id:'cost2', tab:'Power', n:'Bulk Orders', cap:5, base:6, d:l => 'Machines cost ' + 4*l + '% less to build (belts and deposits stay the same).'}];
  const rl = id => { const G = Gx(); return (G && G.rl && G.rl[id]) | 0; };
  const costOf = (r, lv) => Math.round(r.base*Math.pow(1.25, lv));   // lv = the level you have now
  CX.REP = REP; CX.rl = rl; CX.rpPer = () => 2000/(1 + .05*rl('rp2'));
  CX.research2 = id => { const G = Gx(), r = REP.find(q => q.id == id); if (!r) return 'No such research'; G.rl = G.rl || {}; const lv = G.rl[id] | 0; if (lv >= r.cap) return 'Already at the top level'; const c = costOf(r, lv); if ((G.rp || 0) < c) return 'Needs ' + c + ' research points'; G.rp -= c; G.rl[id] = lv + 1; K().save(); if (id == 'cost2' && K().toolBar) K().toolBar(); return ''; };
  // ---------- effects ----------
  const b0 = CX.beltSp; CX.beltSp = b => (b0 ? b0(b) : 1)*(1 + .05*rl('belt2'));
  const TY = {smelt:'smelt2', press:'press2', wire:'press2', asm:'asm2', grand:'asm2'};
  const s0 = CX.spd; CX.spd = b => { let m = s0 ? s0(b) : 1; if (b.t == 'gath') m *= 1 + .05*rl('gath2'); else if (TY[b.t]) m *= 1 + .05*rl(TY[b.t]); else if (K().BD[b.t] && K().BD[b.t].rec) m *= 1 + .05*rl('proc2'); return m; };
  CX.armMul = () => 1 + .05*rl('arm2');
  const se0 = CX.sell; CX.sell = k => (se0 ? se0(k) : 1)*(1 + .02*rl('sell2'));
  CX.ctMul = () => 1 + .1*rl('ct2'); CX.ctRp = () => 1 + .2*rl('ctrp2');
  CX.awayShare = () => .5 + .06*rl('away2'); CX.awayCap = () => (120 + 48*rl('awayt2'))*60;
  const q0 = CX.qPay; if (q0) CX.qPay = q => Math.round(q0(q)*(1 + .1*rl('quest2')));
  CX.pwAdd = () => 10*rl('pw2'); CX.wearMul = () => 1 + .1*rl('wear2');
  const c0 = CX.costAt; CX.costAt = (t, x, y) => { const base = c0 ? c0(t, x, y) : K().BD[t].cost; return t == 'belt' || t == 'dep' || !rl('cost2') ? base : Math.max(1, Math.round(base*(1 - .04*rl('cost2')))); };
  // ---------- the one-time refund for the new points rate ----------
  const ld = CX.loaded; CX.loaded = G => { if (ld) ld(G); G.rl = G.rl || {}; if (!G.rp2k) { G.rp2k = 1; const base = Math.max(0, Number(G.rpBase) || 0), back = Math.floor(base*(1/2000 - 1/5000)); if (back > 0) { G.rp = (G.rp || 0) + back; G.rpBack = back; setTimeout(() => { try { if (K().ov) K().say('New research rate: +' + back.toLocaleString('en-US') + ' research points for the coins you already earned', 6); } catch (e) {} }, 9000); } } };
  // ---------- the panel ----------
  let tab = 'Speed';
  CX.openResearch = t => { if (typeof t == 'string') tab = t; CX.panel('Research (Professor Quill)', 'research', (c, el) => { const G = Gx(), k = K();
      c.append(el('p', {margin:'4px 0', fontSize:'13px'}, 'Research points: ' + Math.floor(G.rp || 0).toLocaleString('en-US') + '. You get them from contracts, and 1 for every ' + Math.round(CX.rpPer()).toLocaleString('en-US') + ' coins you earn.'));
      const tabs = el('div', {display:'flex', flexWrap:'wrap', gap:'5px', margin:'6px 0'}); ['Classic', 'Speed', 'Money', 'Levels', 'Power'].forEach(n => { const b = el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', padding:'6px 10px', borderRadius:'999px', border:'2px solid #121313', background:n == tab ? '#121313' : '#fff', color:n == tab ? '#fff' : '#121313', cursor:'pointer'}, n); b.dataset.rtab = n; b.onclick = () => CX.openResearch(n); tabs.append(b); }); c.append(tabs);
      const row = (kids) => { const r = el('div', {display:'flex', alignItems:'center', gap:'6px', padding:'5px 0', borderBottom:'1px solid #c8c0b0', flexWrap:'wrap'}); r.append(...kids); return r; };
      if (tab == 'Classic') { for (const r of CX.RES) { const done = CX.rs(r.id), can = r.need.every(CX.rs), b = CX.btn(done ? 'Done' : r.rp + ' points', () => { const w = CX.research(r.id); k.say(w || r.n + ' researched!', 2.5); CX.openResearch(); }, {background:done ? '#e0dccb' : can && (G.rp || 0) >= r.rp ? '#D5F367' : '#fff'}); b.dataset.rs = r.id; b.disabled = done;
          const tx = el('span', {flex:'1', minWidth:'160px', opacity:can || done ? '1' : '.55'}); tx.append(el('b', null, r.n), el('span', null, ': ' + r.d + (can || done ? '' : ' (needs ' + r.need.map(q => CX.RES.find(z => z.id == q).n).join(', ') + ')'))); c.append(row([tx, b])); } return; }
      REP.filter(r => r.tab == tab).forEach(r => { const lv = rl(r.id), top = lv >= r.cap, cost = costOf(r, lv), b = CX.btn(top ? 'Top level' : cost + ' points', () => { const w = CX.research2(r.id); k.say(w || r.n + ' level ' + rl(r.id) + '!', 2.5); CX.openResearch(); }, {background:top ? '#e0dccb' : (G.rp || 0) >= cost ? '#D5F367' : '#fff'}); b.dataset.rl = r.id; b.disabled = top;
        const tx = el('span', {flex:'1', minWidth:'160px'}); tx.append(el('b', null, r.n + ' · level ' + lv + ' of ' + r.cap), el('span', null, ': ' + (lv ? 'now: ' + r.d(lv) + ' ' : '') + (top ? '' : 'Next: ' + r.d(lv + 1)))); c.append(row([tx, b])); }); }); };
})();
