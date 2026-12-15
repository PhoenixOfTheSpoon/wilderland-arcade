// Wilderland Arcade · COG HOLLOW · HOLLOW TOWN, stage E4 (cog-town.js, 34d). Jonah's brief of Dec 14, Part E:
//   "HOLLOW TOWN: the Cottages, Wells, Houses and Clock Towers I craft get placed in a town that grows; each new building asks for new goods."
// A "Town" button (once the starter goals are done) opens the town: a drawn picture with twelve plots. The town always has ONE plot ready: it
// wants a Cottage, a Well, a House or a Clock Tower. The next one of those you send to a Truck Dock is placed on the plot (you are still paid
// for it as always). The people who move in then ask for two kinds of goods; send those to a dock, get a thank-you in coins, and the next plot
// is staked out. Nothing changes at the dock: the town only COUNTS what the game already counts as sold (G.sold), from the moment it asked.
// So only things sold at a real dock count (never a bench, a rush, a yard or the inside of a Factory Box), on any level.
// SAVED (one added field): G.town = {p: plots finished, s: 0 waiting for the building / 1 waiting for the goods, b: {item: G.sold when asked}}.
// Every number here (the twelve buildings, what they ask for, the coins) is the builder's first guess: MORNING-REPORT.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K, k0 = K(); if (!k0 || !CX.panel) return;
  const INK = '#121313', FONT = '"Uncut Sans",system-ui,sans-serif', TAU = Math.PI*2;
  // b = the building the plot wants; ask = what its people ask for afterwards; pay = coins when they have it
  const PLOTS = [
    {b:'cottage', n:'The Potter’s Cottage', ask:{pot:20, plank:30}, pay:600},
    {b:'well', n:'The Square Well', ask:{brick:40, pipe:20}, pay:900},
    {b:'cottage', n:'The Glazier’s Cottage', ask:{glass:25, tile:30}, pay:1200},
    {b:'house', n:'The Baker’s House', ask:{beam:30, vase:15}, pay:2000},
    {b:'cottage', n:'The Smith’s Cottage', ask:{steel:30, bolt:60}, pay:2200},
    {b:'well', n:'The Orchard Well', ask:{stone_block:40, bronze:30}, pay:2500},
    {b:'house', n:'The Tinker’s House', ask:{spring:30, lens:20}, pay:3500},
    {b:'clock_tower', n:'The Town Clock', ask:{clock:20, grease:30}, pay:6000},
    {b:'house', n:'The Schoolhouse', ask:{circuit:15, music_box:6}, pay:8000},
    {b:'cottage', n:'The Watchmaker’s Cottage', ask:{pocket_watch:8, silver_bar:20}, pay:8000},
    {b:'house', n:'The Engine House', ask:{steam_engine:6, tin_plate:40}, pay:10000},
    {b:'clock_tower', n:'The Founders’ Tower', ask:{automaton:3, telescope:10}, pay:20000}];
  const N = PLOTS.length, fmt = n => Math.floor(n).toLocaleString('en-US'), itN = q => (K().IT[q] ? K().IT[q].n : q);
  const sold = (G, q) => Math.max(0, Number(G.sold && G.sold[q]) || 0);
  const ready = G => (G.goal | 0) >= K().GOALS.length;
  const away = () => !!(CX.sub && CX.sub.inside && CX.sub.inside()) || !!(CX.box && CX.box._busy && CX.box._busy());   /* at a bench, in a yard, inside a box, or while a design is measured: G is not the real factory */
  const begin = (G, p, s) => { const b = {}; if (p < N) for (const q of (s ? Object.keys(PLOTS[p].ask) : [PLOTS[p].b])) b[q] = sold(G, q); G.town = {p, s, b}; return G.town; };
  // what is saved, read carefully: anything odd is put right without losing the plots already finished
  const read = G => { const t = G.town; if (!t || typeof t != 'object' || Array.isArray(t)) return null; const p = Math.max(0, Math.min(N, Math.floor(Number(t.p) || 0))); if (t.p !== p) t.p = p; const s = t.s ? 1 : 0; if (t.s !== s) t.s = s; if (!t.b || typeof t.b != 'object' || Array.isArray(t.b)) t.b = {}; if (p < N) for (const q of (s ? Object.keys(PLOTS[p].ask) : [PLOTS[p].b])) if (!(Number(t.b[q]) >= 0)) t.b[q] = sold(G, q); return t; };
  const have = (G, t, q) => { let base = Number(t.b[q]); if (!(base >= 0)) base = t.b[q] = sold(G, q); if (sold(G, q) < base) base = t.b[q] = sold(G, q); return sold(G, q) - base; };   /* a count that went down (it never should) starts again from there */
  const state = () => { const G = K().G, t = read(G) || {p:0, s:0, b:{}}, P = PLOTS[t.p]; return {p:t.p, s:t.s, done:t.p >= N, plot:P || null, got:P ? Object.fromEntries((t.s ? Object.keys(P.ask) : [P.b]).map(q => [q, read(G) ? have(G, t, q) : 0])) : {}}; };
  let acc = 0, live = null;
  const tick = () => { const k = K(), G = k.G; if (!G || !ready(G) || away()) return; let t = read(G); if (!t) { begin(G, 0, 0); k.save(); return; } if (t.p >= N) return; const P = PLOTS[t.p];
    if (!t.s) { if (have(G, t, P.b) >= 1) { begin(G, t.p, 1); k.say('Hollow Town: your ' + itN(P.b) + ' is now ' + P.n + '. Its people ask for ' + askTxt(P) + '.', 6); k.save(); reopen(); } return; }
    if (Object.keys(P.ask).every(q => have(G, t, q) >= P.ask[q])) { G.coins += P.pay; begin(G, t.p + 1, 0); k.say('Hollow Town: ' + P.n + ' has all it asked for. +' + fmt(P.pay) + ' coins.' + (t.p + 1 < N ? ' The town stakes out a plot for a ' + itN(PLOTS[t.p + 1].b) + '.' : ' The town is finished!'), 6); k.save(); reopen(); if (window.Arcade && window.Arcade.sfx) try { window.Arcade.sfx('win'); } catch (e) {} } };
  const MANY = {pot:'pots', plank:'planks', brick:'bricks', pipe:'pipes', glass:'glass', tile:'roof tiles', beam:'beams', vase:'vases', steel:'steel', bolt:'bolts', stone_block:'stone blocks', bronze:'bronze', spring:'springs', lens:'lenses', clock:'clockwork', grease:'grease', circuit:'circuits', music_box:'music boxes', pocket_watch:'pocket watches', silver_bar:'silver bars', steam_engine:'steam engines', tin_plate:'tin plates', automaton:'automatons', telescope:'telescopes'};
  const askTxt = Q => Object.keys(Q.ask).map(q => Q.ask[q] + ' ' + (MANY[q] || itN(q).toLowerCase())).join(' and ');
  const bz0 = CX.biz; CX.biz = dt => { if (bz0) bz0(dt); acc += dt; if (acc < .5) return; acc = 0; try { tick(); if (live && live.el.isConnected) live.up(); else live = null; } catch (e) {} };
  // ---------- drawn: the town ----------
  const PG = (g, pts, fill) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.stroke(); };
  const shade = (g, x, y, w, h) => { g.fillStyle = 'rgba(18,19,19,.16)'; g.fillRect(x, y, w, h); };
  const win = (g, x, y, w, h) => { g.fillStyle = '#f2dc9a'; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w/2, y); g.lineTo(x + w/2, y + h); g.stroke(); };
  const DRAW = {
    cottage:(g, u) => { PG(g, [[-u*6.5, 0], [-u*6.5, -u*6], [u*6.5, -u*6], [u*6.5, 0]], '#e8d3a2'); shade(g, u*2.5, -u*6, u*4, u*6); PG(g, [[u*3, -u*9], [u*3, -u*12.5], [u*5, -u*12.5], [u*5, -u*8]], '#8a5a44');
      PG(g, [[-u*8, -u*5.6], [-u*4.5, -u*11], [u*4.5, -u*11], [u*8, -u*5.6]], '#b98a4a'); g.beginPath(); g.moveTo(-u*5.6, -u*8); g.lineTo(u*5.6, -u*8); g.stroke(); g.fillStyle = '#7a4f2a'; g.fillRect(-u*1.4, -u*4.4, u*2.8, u*4.4); g.strokeRect(-u*1.4, -u*4.4, u*2.8, u*4.4); win(g, -u*5.2, -u*4.2, u*2.6, u*2.4); win(g, u*2.6, -u*4.2, u*2.6, u*2.4); },
    well:(g, u) => { g.beginPath(); g.moveTo(-u*3.6, -u*3.5); g.lineTo(-u*3.6, -u*10); g.moveTo(u*3.6, -u*3.5); g.lineTo(u*3.6, -u*10); g.stroke(); g.beginPath(); g.moveTo(0, -u*9.4); g.lineTo(0, -u*5.6); g.stroke(); PG(g, [[-u*1.1, -u*5.8], [u*1.1, -u*5.8], [u*.9, -u*3.9], [-u*.9, -u*3.9]], '#9a6a3a');
      PG(g, [[-u*5.6, -u*9.4], [0, -u*13], [u*5.6, -u*9.4]], '#b5532f'); PG(g, [[-u*4.6, 0], [-u*4.6, -u*3.8], [u*4.6, -u*3.8], [u*4.6, 0]], '#a8a098'); shade(g, u*1.6, -u*3.8, u*3, u*3.8); g.beginPath(); g.moveTo(-u*4.6, -u*1.9); g.lineTo(u*4.6, -u*1.9); g.moveTo(-u*1.5, -u*3.8); g.lineTo(-u*1.5, -u*1.9); g.moveTo(u*1.5, -u*1.9); g.lineTo(u*1.5, 0); g.stroke(); },
    house:(g, u) => { PG(g, [[-u*7.5, 0], [-u*7.5, -u*10.5], [u*7.5, -u*10.5], [u*7.5, 0]], '#d9b48a'); shade(g, u*3, -u*10.5, u*4.5, u*10.5); PG(g, [[-u*5.6, -u*14], [-u*5.6, -u*18.5], [-u*3.4, -u*18.5], [-u*3.4, -u*15]], '#8a5a44');
      PG(g, [[-u*9, -u*10], [0, -u*17.5], [u*9, -u*10]], '#b5532f'); g.beginPath(); g.moveTo(-u*5.2, -u*12.4); g.lineTo(u*5.2, -u*12.4); g.stroke(); g.fillStyle = '#7a4f2a'; g.fillRect(-u*1.5, -u*4.6, u*3, u*4.6); g.strokeRect(-u*1.5, -u*4.6, u*3, u*4.6); win(g, -u*6, -u*4.4, u*2.8, u*2.6); win(g, u*3.2, -u*4.4, u*2.8, u*2.6); win(g, -u*6, -u*9, u*2.8, u*2.6); win(g, -u*1.4, -u*9, u*2.8, u*2.6); win(g, u*3.2, -u*9, u*2.8, u*2.6); },
    clock_tower:(g, u) => { PG(g, [[-u*4.6, 0], [-u*4.6, -u*19], [u*4.6, -u*19], [u*4.6, 0]], '#c8b088'); shade(g, u*1.7, -u*19, u*2.9, u*19); PG(g, [[-u*5.8, -u*18.6], [0, -u*27], [u*5.8, -u*18.6]], '#5a6e8a'); g.beginPath(); g.moveTo(-u*4.6, -u*8.5); g.lineTo(u*4.6, -u*8.5); g.stroke();
      g.beginPath(); g.arc(0, -u*13.6, u*3.1, 0, TAU); g.fillStyle = '#f4efe0'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -u*13.6); g.lineTo(0, -u*15.8); g.moveTo(0, -u*13.6); g.lineTo(u*1.5, -u*12.8); g.stroke(); g.fillStyle = '#7a4f2a'; g.fillRect(-u*1.5, -u*4.6, u*3, u*4.6); g.strokeRect(-u*1.5, -u*4.6, u*3, u*4.6); win(g, -u*1.3, -u*7.9, u*2.6, u*2.2); }};
  const lot = (g, u, word) => { g.beginPath(); for (const x of [-u*6, u*6]) { g.moveTo(x, 0); g.lineTo(x, -u*4); } g.stroke(); g.save(); g.strokeStyle = '#8a5a32'; g.lineWidth = Math.max(1, u*.5); g.beginPath(); g.moveTo(-u*6, -u*3.2); g.quadraticCurveTo(0, -u*1.6, u*6, -u*3.2); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -u*6); g.stroke(); PG(g, [[-u*4.4, -u*9.6], [u*4.4, -u*9.6], [u*4.4, -u*5.6], [-u*4.4, -u*5.6]], '#EDE9D8'); g.fillStyle = INK; g.font = '900 ' + Math.max(6, Math.round(u*2.3)) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, -u*7.5); };
  const SPOT = i => (i < 6 ? [34 + i*54.5, 183, 2.5] : [44 + (i - 6)*51, 121, 1.9]);   // six in front, six behind (drawn first)
  const scene = (g, t) => { const W = 340, H = 190; g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = '#cfdccf'; g.fillRect(0, 0, W, H); g.strokeStyle = INK; g.lineWidth = 2;
    g.beginPath(); g.arc(292, 30, 13, 0, TAU); g.fillStyle = '#f2dc9a'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 82); g.quadraticCurveTo(70, 44, 150, 74); g.quadraticCurveTo(240, 40, 340, 80); g.lineTo(340, 190); g.lineTo(0, 190); g.closePath(); g.fillStyle = '#a9c09a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 118); g.quadraticCurveTo(170, 104, 340, 118); g.lineTo(340, 190); g.lineTo(0, 190); g.closePath(); g.fillStyle = '#8fae7a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 126); g.quadraticCurveTo(170, 116, 340, 126); g.lineTo(340, 140); g.quadraticCurveTo(170, 130, 0, 140); g.closePath(); g.fillStyle = '#d9c39a'; g.fill(); g.stroke();
    const order = [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5]; for (const i of order) { const [x, y, u] = SPOT(i), built = i < t.p || (i == t.p && t.s); if (!built && i != t.p) continue; g.save(); g.translate(x, y); g.lineWidth = 2; g.strokeStyle = INK;
      g.fillStyle = 'rgba(18,19,19,.22)'; g.beginPath(); g.ellipse(u*1.5, 0, u*(built ? 8 : 6), u*1.3, 0, 0, TAU); g.fill(); if (built) DRAW[PLOTS[i].b](g, u); else lot(g, u, String(i + 1)); g.restore(); } };
  const sceneEl = t => { const c = document.createElement('canvas'), d = Math.max(2, window.devicePixelRatio || 1); c.width = 340*d; c.height = 190*d; c.style.width = '100%'; c.style.height = 'auto'; c.style.display = 'block'; c.style.border = '2px solid ' + INK; c.style.borderRadius = '10px'; c.style.boxSizing = 'border-box'; const g = c.getContext('2d'); g.scale(d, d); scene(g, t); c.dataset.townScene = t.p + ':' + t.s; return c; };
  // ---------- the card ----------
  const open = () => CX.panel('Hollow Town', 'town', (c, el) => { const k = K(), G = k.G, t = read(G) || {p:0, s:0, b:{}}, Q = PLOTS[t.p], ups = [];
    c.append(sceneEl(t)); const cnt = el('div', {font:'900 14px ' + FONT, margin:'6px 0 4px'}, 'Buildings: ' + (t.p + (t.s ? 1 : 0)) + ' of ' + N); cnt.dataset.townCount = t.p + (t.s ? 1 : 0); c.append(cnt);
    if (!ready(G)) c.append(el('div', {fontSize:'13px'}, 'Finish the starter goals first: then the town stakes out its first plot.'));
    else if (!Q) { const d = el('div', {fontSize:'13px'}, 'Hollow Town is finished: twelve buildings, and every one of them has what it asked for. Everyone in it says thank you.'); d.dataset.townDone = '1'; c.append(d); }
    else if (!t.s) { const d = el('div', {fontSize:'13px'}, 'Plot ' + (t.p + 1) + ' is staked out for ' + Q.n + '. The town needs a ' + itN(Q.b).toUpperCase() + ': the next one you send to a Truck Dock is placed here (you are paid for it as always). Its people will then ask for goods.'); d.dataset.townNeed = Q.b; c.append(d);
      if (CX.openRecipes) { const hb = CX.btn('How to make a ' + itN(Q.b), () => CX.openRecipes(Q.b), {background:'#fff'}); hb.dataset.townHow = Q.b; c.append(hb); } }
    else { c.append(el('div', {fontSize:'13px', marginBottom:'4px'}, Q.n + ' is built. Its people ask for these. Send them to a Truck Dock (you are paid for them as always); when they have them all the town thanks you with ' + fmt(Q.pay) + ' coins and stakes out the next plot.'));
      for (const q of Object.keys(Q.ask)) { const row = el('div', {display:'flex', alignItems:'center', gap:'6px', padding:'3px 0', fontWeight:'800', fontSize:'14px'}), num = el('span', null, ''); row.dataset.townItem = q; if (CX.icon) row.append(CX.icon(q, 22)); row.append(el('span', {flex:'1'}, itN(q)), num); c.append(row);
        ups.push(() => { const tt = read(K().G); if (!tt) return; const h = Math.min(Q.ask[q], have(K().G, tt, q)), s = fmt(h) + ' of ' + fmt(Q.ask[q]); if (num.textContent != s) { num.textContent = s; num.style.color = h >= Q.ask[q] ? '#00803a' : INK; } }); } }
    if (t.p > 0 || t.s) { c.append(el('div', {font:'900 13px ' + FONT, marginTop:'8px'}, 'In the town so far')); c.append(el('div', {fontSize:'12px', color:'#5a4a2a'}, PLOTS.slice(0, t.p + (t.s ? 1 : 0)).map(q => q.n).join(', ') + '.')); }
    c.append(el('div', {fontSize:'12px', color:'#5a4a2a', marginTop:'8px'}, 'Only things sold at a real Truck Dock count, on any level, from the moment the town asks. Things kept in the dock store are not sold, so they do not count.'));
    ups.forEach(f => f()); live = {el:cnt, up:() => ups.forEach(f => f())}; });
  const reopen = () => { try { if (document.querySelector('[data-card=town]')) open(); } catch (e) {} };
  // ---------- the button ----------
  let btn = null; const paint = () => { if (!btn || btn.dataset.pzHid) return; const G = K().G; btn.style.display = G && ready(G) && !away() ? '' : 'none'; };
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); const k = K(), box = CX.btnBar; if (!box) return;
    btn = k.el('button', {font:'800 12px ' + FONT, height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid ' + INK, background:'#d9b48a', color:INK, cursor:'pointer'}, 'Town'); btn.dataset.b = 'town'; btn.title = 'Hollow Town: your Cottages, Wells, Houses and Clock Towers are placed here'; btn.onclick = () => { open(); btn.blur(); }; box.append(btn); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1500); k.layout(); };
  CX.town = {PLOTS, state, open, askTxt, _tick:tick, _scene:sceneEl};
})();
