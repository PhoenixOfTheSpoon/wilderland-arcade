// Wilderland Arcade · COG HOLLOW · THE DEEP HOLLOWS, stage 1 (cog-levels.js, 33e). Jonah's brief of Dec 13 ("go" 12:53). Spec: specs/cog-levels.md.
// New LEVELS: other maps to build on. This file: the Levels button, the Hollow Map, travel, the save design, earning in levels you are not in,
// and the first new level, Coldiron Pass, as bare land (its cold rule, cobalt, quests, project and freight come in stage 2).
// THE SAVE (only added fields). In memory G holds the level you are standing in: G.b, G.plots, G.dug, G.dugN, G.dep, G.store, G.keep, G.pw, G.pwBase,
//   G.rate (the fields in PM). Every other level waits in G.lv.maps[id]. G.lv = {cur, maps, open:{id:1}}.
//   ON DISK the top of the save is ALWAYS Home (CX.pack), whatever level you are in: the arcade's cogSame / cogBest / "Other factory" read save.b
//   and must always see the Home factory, and an older build of the game opens Home untouched and carries G.lv along unread.
// Levels you are not in earn at the rate last measured there (map.mr, coins a second): in full while Cog Hollow is open, and by the away rule
//   (half, 2 hours at most) while it was closed. Nothing is simulated there, so phones and Chromebooks stay fast.
// Every level uses the same 44 x 26 grid, the same four plots (ids home / east / marsh / quarry, renamed and repriced) and the dock tile, so the
//   rest of the game (cards, jam finder, blueprints, skins, deposits, contracts, stats) works on whatever G.b is in memory.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K;
  const PM = ['b', 'plots', 'dug', 'dugN', 'dep', 'store', 'keep', 'pw', 'pwBase', 'rate'];
  const UNLOCK0 = 250000, RL = id => (CX.rl ? CX.rl(id) : 0) || 0;   /* research (cog-research2.js) */
  // t = terrain(x, y, r, r2) for the three plots that are for sale and the first plot (G_ values: 0 plain 1 rock 2 tree 3 water 4 hill 5 sand)
  const LV = {
    home:{n:'Home', col:'#c9a45a', say:'Where it all started. Your first factory.'},
    cold:{n:'Coldiron Pass', col:'#8fb3c7', say:'A high, frozen pass. Plenty of coal and iron under the snow.', rule:'Coming next: the cold. Machines away from a Heater will run at half speed, and cobalt waits under the ice.',
      plots:[['Base Camp', 0, 'A sheltered hollow with iron, coal, copper, stone, wood and a spring.'], ['Frozen Ridge', 25000, 'Rocks and hills; iron, coal, tin and silver.'], ['Icefall Lake', 75000, 'A frozen lake to bridge, pines all round; copper, sand, wood and water.'], ['Deep Drift', 200000, 'Deep snow over rock; coal, stone, oil, silver and iron.']],
      nodes:[[3, 2, 'iron_ore'], [4, 2, 'iron_ore'], [3, 3, 'iron_ore'], [9, 1, 'coal'], [10, 1, 'coal'], [15, 2, 'coal'], [2, 9, 'copper_ore'], [3, 9, 'copper_ore'], [8, 11, 'stone'], [9, 11, 'stone'], [14, 10, 'water'], [15, 10, 'water'], [0, 5, 'wood'], [0, 6, 'wood'],
        [26, 2, 'iron_ore'], [27, 2, 'iron_ore'], [34, 3, 'coal'], [35, 3, 'coal'], [40, 8, 'tin_ore'], [41, 8, 'tin_ore'], [30, 10, 'silver_ore'], [31, 10, 'silver_ore'],
        [3, 16, 'copper_ore'], [4, 16, 'copper_ore'], [16, 23, 'sand'], [17, 23, 'sand'], [2, 23, 'wood'], [3, 23, 'wood'], [18, 15, 'water'], [19, 15, 'water'],
        [26, 16, 'coal'], [27, 16, 'coal'], [28, 16, 'coal'], [40, 15, 'stone'], [41, 15, 'stone'], [34, 22, 'oil'], [35, 22, 'oil'], [25, 23, 'silver_ore'], [41, 23, 'iron_ore'], [42, 23, 'iron_ore']],
      ter:(x, y, r, r2) => { if (x < 22 && y < 13) return r < .05 ? 1 : 0; if (y < 13) return r < .2 ? 1 : r2 < .25 ? 4 : 0;
        if (x < 22) { const d = Math.hypot((x - 10)/6, (y - 19.5)/3.2); return d < 1 ? 3 : r < .18 ? 2 : 0; } return r < .18 ? 1 : r2 < .3 ? 4 : 0; }},
    sunk:{n:'The Sunken Works', col:'#5f9aa0', say:'An old works at the edge of the tide.', soon:1},
    ember:{n:'The Ember Vents', col:'#c9694a', say:'Hot ground and roaring vents.', soon:1},
    mesa:{n:'Cloudshelf Mesa', col:'#c8b98a', say:'Two heights, and wind that never stops.', soon:1},
    heart:{n:'The Clockwork Heart', col:'#d9a441', say:'The middle of the Hollow. It needs something from everywhere.', soon:1}};
  const ORDER = ['home', 'cold', 'sunk', 'ember', 'mesa', 'heart'], PREV = {sunk:'cold', ember:'sunk', mesa:'ember', heart:'mesa'};
  const fmt = n => Math.floor(n).toLocaleString('en-US'), unlockCost = () => Math.round(UNLOCK0*(1 - .05*RL('gate2')));
  let HOME_NODES = null, HOME_PLOTS = null, cameAt = 0, prevMr = 0, mapEl = null, sel = null, awayLv = 0;
  const lvOf = G => { G.lv = G.lv && typeof G.lv == 'object' ? G.lv : {}; G.lv.cur = LV[G.lv.cur] ? G.lv.cur : 'home'; G.lv.maps = G.lv.maps || {}; G.lv.open = G.lv.open || {}; return G.lv; };
  const cur = () => { const k = K(); return k && k.G && k.G.lv && LV[k.G.lv.cur] ? k.G.lv.cur : 'home'; };
  const stash = G => { const m = {}; PM.forEach(f => { if (G[f] !== undefined) m[f] = G[f]; }); return m; };
  const take = (G, m) => { PM.forEach(f => { if (m[f] !== undefined) G[f] = m[f]; else delete G[f]; }); };
  const r3 = v => Math.round(v*1000)/1000;
  const slim = m => { try { Object.values(m.b || {}).forEach(b => { if (typeof b.p == 'number') b.p = r3(b.p); (b.items || []).forEach(it => { it.p = r3(it.p); }); }); } catch (e) {} return m; };   // a parked level is not running: shorter numbers, a smaller save
  const freshMap = () => { const k = K(), D = k.DOCK; return {b:{[k.key(D[0], D[1])]:{t:'dock', x:D[0], y:D[1], d:2, items:[], inb:{}, out:[], p:0}}, plots:['home'], dug:{}, dugN:0, dep:[], store:{}, keep:{}, pwBase:60, rate:0, mr:0}; };
  // the rate this level is really making: measured once you have been here a minute, the last known one before that
  const liveRate = () => { const k = K(); return (k.now() - cameAt) >= 60 ? k.rateNow() : Math.max(prevMr, k.rateNow()); };
  // ---------- the save: Home on top, always ----------
  CX.pack = G => { try { const lv = G.lv; if (!lv || !lv.maps) return G; const here = stash(G); here.rate = liveRate(); here.mr = here.rate;
      if (lv.cur == 'home' || !lv.maps.home) return Object.assign({}, G, {rate:here.rate});
      const out = Object.assign({}, G), maps = Object.assign({}, lv.maps); const home = maps.home; delete maps.home; maps[lv.cur] = here; take(out, home); out.lv = Object.assign({}, lv, {maps}); return out; } catch (e) { return G; } };
  const unpack = G => { const lv = lvOf(G); G.lv = Object.assign({}, lv, {open:Object.assign({}, lv.open), maps:Object.assign({}, lv.maps)});   /* every other field of lv (quests, projects) is kept as it is */ const L = G.lv;
    if (L.cur != 'home' && L.maps[L.cur]) { const home = stash(G); home.mr = Number(home.rate) || 0; const m = L.maps[L.cur]; delete L.maps[L.cur]; L.maps.home = home; take(G, m); prevMr = Number(m.mr) || 0; } else { L.cur = 'home'; prevMr = Number(G.rate) || 0; } };
  // ---------- the world of a level: patches, plots, ground ----------
  const world = id => { const k = K(), N = k.NODES, L = LV[id]; N.length = 0; (id == 'home' ? HOME_NODES : L.nodes).forEach(n => N.push(n.slice()));
    CX.PLOTS.forEach((p, i) => { const h = HOME_PLOTS[i]; if (id == 'home' || !L.plots) { p.n = h.n; p.price = h.price; p.d = h.d; } else { p.n = L.plots[i][0]; p.price = Math.round(L.plots[i][1]*(1 - .05*RL('land2'))); p.d = L.plots[i][2]; } });
    if (CX.terBuild) CX.terBuild(); try { if (CX.depSync) CX.depSync(); } catch (e) {} };
  CX.lvTer = (set, hash, W, H) => { const id = cur(), L = LV[id]; if (id == 'home' || !L || !L.ter) return false; const k = K();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, L.ter(x, y, hash(x, y, 7 + id.length*13), hash(x, y, 31 + id.length*7)));
    const clear = (x, y, keepW) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!(keepW && L.ter(x + dx, y + dy, 1, 1) == 3 && (dx || dy))) set(x + dx, y + dy, 0); };
    L.nodes.forEach(n => clear(n[0], n[1], true)); clear(k.DOCK[0], k.DOCK[1]); for (let y = 4; y <= 8; y++) for (let x = 19; x < 26; x++) set(x, y, 0); for (let y = 11; y < 16; y++) for (let x = 16; x < 21; x++) set(x, y, 0); return true; };
  // ---------- travel ----------
  const isOpen = (G, id) => id == 'home' || !!(G.lv.open && G.lv.open[id]);
  const homePlots = G => (cur() == 'home' ? G.plots : (G.lv.maps.home || {}).plots) || ['home'];
  const unlockWhy = (G, id) => { const L = LV[id]; if (!L || id == 'home') return ''; if (L.soon) return (L.soon == 2 ? 'Opens by itself, free, when ' : 'Opens in a later update, once ') + LV[PREV[id]].n + '’s big project is finished.';   /* 33w: soon 2 = built, waiting for the project before it (cog-lv-sunken.js) */
    if (homePlots(G).length < 4) return 'Buy all four plots at Home first.'; if (G.coins < unlockCost()) return 'Costs ' + fmt(unlockCost()) + ' coins (you have ' + fmt(G.coins) + ').'; return ''; };
  const unlock = id => { const k = K(), G = k.G; lvOf(G); if (isOpen(G, id)) return ''; const why = unlockWhy(G, id); if (why) return why; G.coins -= unlockCost(); G.lv.open[id] = 1; k.save(); return ''; };
  const travel = id => { const k = K(), G = k.G, lv = lvOf(G); if (!LV[id] || !isOpen(G, id)) return false; if (id == lv.cur) return true;
    if (CX.cardClose) CX.cardClose(); k.cancelDrag(); if (lv.cur == 'home') measure(G); const here = stash(G); here.rate = liveRate(); here.mr = here.rate; lv.maps[lv.cur] = slim(here);
    const m = lv.maps[id] || freshMap(); delete lv.maps[id]; take(G, m); prevMr = Number(m.mr) || 0; lv.cur = id; cameAt = k.now(); world(id); k.clearEarn(); arrSnap = id == 'home' ? snap(G) : null;
    Object.values(G.b).forEach(b => { b.items = b.items || []; b.inb = b.inb || {}; b.out = b.out || []; b.p = b.p || 0; }); if (CX.cam) CX.cam.fit = 1; k.layout(); k.toolBar(); k.save(); paintBtn();
    k.say('Welcome to ' + LV[id].n + '. Your other levels keep working.', 3.5); return true; };
  // ---------- HOME SUPPLY (33i, Jonah Dec 14): in a level you pick a few kinds of thing (3; research adds more: CX.lv.linkMax). Whatever Home's dock store
  // holds of those kinds comes over to this level's dock store, and more keeps arriving at the rate Home's dock was taking that thing in when you were last
  // there for a minute or more (G.lv.hsr[kind] = a second), up to 500 of a kind waiting here. Saved: G.lv.link[level] = [kinds], G.lv.hsr.
  let arrSnap = null; const acc = {}, LINK_CAP = 500;
  const snap = G => { const o = {}; for (const k in (G.sold || {})) o[k] = G.sold[k] || 0; for (const k in (G.store || {})) o[k] = (o[k] || 0) + (G.store[k] || 0); return o; };
  const measure = G => { const secs = K().now() - cameAt; if (!arrSnap || secs < 60) return; const now = snap(G), o = {}; for (const k in now) { const d = (now[k] - (arrSnap[k] || 0))/secs; if (d > .001) o[k] = r3(d); } G.lv.hsr = o; };
  const linkCap = () => LINK_CAP + 100*RL('linkcap');
  const linkMax = () => 3 + (CX.rl ? (CX.rl('link') || 0) : 0);
  const linkOf = G => { const lv = G.lv; lv.link = lv.link || {}; return lv.link[lv.cur] = lv.link[lv.cur] || []; };
  const homeStore = G => (G.lv.maps.home && (G.lv.maps.home.store = G.lv.maps.home.store || {})) || {};
  const linkSet = (k, on) => { const G = K().G; if (cur() == 'home' || !K().IT[k]) return 'Pick these inside a level'; const L = linkOf(G), i = L.indexOf(k); if (on) { if (i >= 0) return ''; if (L.length >= linkMax()) return 'All ' + linkMax() + ' places are used. Take one off first.'; L.push(k); } else if (i >= 0) L.splice(i, 1); K().save(); return ''; };
  const linkTick = (G, dt) => { if (G.lv.cur == 'home' || !G.lv.maps.home) return; const L = (G.lv.link || {})[G.lv.cur]; if (!L || !L.length) return; const hs = homeStore(G), sr = G.lv.hsr || {}; G.store = G.store || {};
    for (const k of L) { if ((hs[k] || 0) > 0) { G.store[k] = (G.store[k] || 0) + hs[k]; hs[k] = 0; } const r = sr[k] || 0; if (r > 0 && (G.store[k] || 0) < linkCap()) { acc[k] = (acc[k] || 0) + r*dt; if (acc[k] >= 1) { const n = Math.floor(acc[k]); acc[k] -= n; G.store[k] = Math.min(linkCap(), (G.store[k] || 0) + n); } } } };
  const parked = G => Object.entries((G.lv && G.lv.maps) || {}).filter(([id]) => LV[id]);
  const parkedRate = G => parked(G).reduce((a, [, m]) => a + (Number(m.mr) || 0), 0)*(1 + .05*RL('park2'));
  // ---------- hooks ----------
  const ld = CX.loaded; CX.loaded = G => { const k = K(); if (HOME_NODES) { k.NODES.length = 0; HOME_NODES.forEach(n => k.NODES.push(n.slice())); } if (ld) ld(G);
    if (!HOME_NODES) { HOME_NODES = k.NODES.filter(n => n[3] != 'dep').map(n => n.slice()); HOME_PLOTS = CX.PLOTS.map(p => ({n:p.n, price:p.price, d:p.d})); }
    const t0 = Number(G.t) || Date.now(); unpack(G); cameAt = k.now(); world(G.lv.cur); arrSnap = G.lv.cur == 'home' ? snap(G) : null;
    const secs = Math.min(CX.awayCap ? CX.awayCap() : 2*3600, Math.max(0, (Date.now() - t0)/1000)); awayLv = Math.floor(parkedRate(G)*secs*(CX.awayShare ? CX.awayShare() : .5)); if (awayLv > 0) { G.coins += awayLv; G.earned = (G.earned || 0) + awayLv; const n = awayLv; setTimeout(() => { try { if (K().ov) K().say('Your other levels earned +' + fmt(n) + ' coins while you were away', 5); } catch (e) {} }, 5600); } };
  const bz = CX.biz; CX.biz = dt => { if (bz) bz(dt); const G = K().G; if (!G || !G.lv) return; const r = parkedRate(G); if (r > 0) { const v = r*dt; G.coins += v; G.earned = (G.earned || 0) + v; } try { linkTick(G, dt); } catch (e) {} };
  if (CX.quest && CX.quest.tick) { const qt = CX.quest.tick; CX.quest.tick = (G, dt) => { if (cur() == 'home') return qt(G, dt); }; }   // Home's quests only move at Home (each level gets its own quest line)
  const co = CX.cardOpen, cc = CX.cardClose; CX.cardOpen = () => !!mapEl || !!(co && co()); CX.cardClose = () => { if (mapEl) { closeMap(); return; } if (cc) cc(); };
  // ---------- the Levels button ----------
  let btn = null; const paintBtn = () => { if (btn) btn.textContent = 'Levels · ' + LV[cur()].n; };
  const op = CX.opened; CX.opened = () => { if (op) op(); const k = K(), bar = CX.btnBar; if (!bar) return;
    btn = k.el('button', {font:'900 13px "Uncut Sans",system-ui,sans-serif', height:'32px', padding:'0 12px', borderRadius:'10px', border:'2px solid #121313', background:'#F9BF01', color:'#121313', cursor:'pointer'}, ''); btn.dataset.levels = '1'; btn.title = 'The Hollow Map: travel to your other levels'; btn.onclick = () => openMap(); bar.prepend(btn); paintBtn(); k.layout(); };
  // ---------- the Hollow Map ----------
  const POS = {home:[78, 196], cold:[176, 84], sunk:[286, 200], ember:[388, 88], mesa:[478, 204], heart:[520, 66]}, MW = 600, MH = 270;
  const icon = (g, id, x, y) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#121313'; g.lineWidth = 2.5; const P = (pts, fill) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.stroke(); };
    if (id == 'home') { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i*TAU/16, r = i % 2 ? 11 : 15; g.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } g.closePath(); g.fillStyle = '#EDE9D8'; g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fillStyle = '#121313'; g.fill(); }
    else if (id == 'cold') { P([[-16, 12], [-3, -13], [5, 0], [9, -6], [17, 12]], '#6f8794'); P([[-8, -3], [-3, -13], [2, -4], [-1, -1], [-4, -5]], '#fff'); }
    else if (id == 'sunk') { [-6, 2, 10].forEach((dy, i) => { g.beginPath(); g.moveTo(x - 15, y + dy); g.quadraticCurveTo(x - 8, y + dy - 7, x, y + dy); g.quadraticCurveTo(x + 8, y + dy + 7, x + 15, y + dy); g.strokeStyle = '#121313'; g.lineWidth = 6; g.stroke(); g.strokeStyle = i == 1 ? '#EDE9D8' : '#bfe0e0'; g.lineWidth = 2.5; g.stroke(); }); }
    else if (id == 'ember') { P([[0, -16], [9, -3], [11, 7], [5, 14], [-5, 14], [-11, 7], [-7, -2], [-3, 3]], '#f2b441'); P([[0, -2], [4, 6], [2, 11], [-2, 11], [-4, 6]], '#fff3cf'); }
    else if (id == 'mesa') { P([[-16, 13], [-11, -3], [11, -3], [16, 13]], '#a8905a'); g.beginPath(); g.arc(x - 4, y - 11, 5, 0, TAU); g.arc(x + 3, y - 13, 6, 0, TAU); g.arc(x + 10, y - 10, 4.5, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.stroke(); }
    else { g.beginPath(); g.moveTo(x, y + 14); g.bezierCurveTo(x - 22, y - 2, x - 10, y - 18, x, y - 6); g.bezierCurveTo(x + 10, y - 18, x + 22, y - 2, x, y + 14); g.closePath(); g.fillStyle = '#c24a3a'; g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fillStyle = '#F9BF01'; g.fill(); g.stroke(); } };
  const lock = (g, x, y) => { g.strokeStyle = '#121313'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y - 3, 5, Math.PI, 0); g.stroke(); g.fillStyle = '#EDE9D8'; g.beginPath(); g.rect(x - 7, y - 3, 14, 11); g.fill(); g.stroke(); };
  const drawMap = cv => { const k = K(), G = k.G, g = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, w = cv.clientWidth || MW, s = w/MW; cv.width = w*dpr; cv.height = MH*s*dpr; g.setTransform(dpr*s, 0, 0, dpr*s, 0, 0);
    g.fillStyle = '#e3dcc2'; g.fillRect(0, 0, MW, MH); g.fillStyle = '#d6cdae'; [[60, 60, 70, 30], [330, 230, 90, 26], [470, 130, 60, 22], [220, 150, 50, 18]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); });
    g.strokeStyle = '#121313'; g.lineWidth = 3; g.setLineDash([2, 9]); g.lineCap = 'round'; g.beginPath(); ORDER.forEach((id, i) => { const [x, y] = POS[id]; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
    ORDER.forEach(id => { const [x, y] = POS[id], L = LV[id], open = isOpen(G, id), here = id == cur();
      g.fillStyle = 'rgba(18,19,19,.18)'; g.beginPath(); g.ellipse(x + 3, y + 30, 26, 6, 0, 0, TAU); g.fill();
      if (sel == id) { g.strokeStyle = '#F9BF01'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 33, 0, TAU); g.stroke(); }
      g.fillStyle = open ? L.col : '#b9b3a2'; g.strokeStyle = '#121313'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, 28, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = open ? 1 : .45; icon(g, id, x, y); g.globalAlpha = 1; if (!open) lock(g, x + 20, y + 20);
      g.fillStyle = '#121313'; g.font = '900 12px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(L.n, x, y + 48); if (here) { g.font = '800 10px "Uncut Sans",system-ui,sans-serif'; g.fillStyle = '#7a3a12'; g.fillText('YOU ARE HERE', x, y - 36); } }); };
  const closeMap = () => { if (mapEl) mapEl.remove(); mapEl = null; };
  const openMap = () => { const k = K(), el = k.el, G = k.G; lvOf(G); if (co && co() && cc) cc(); closeMap(); sel = sel && LV[sel] ? sel : cur();
    mapEl = el('div', {position:'absolute', inset:'0', background:'rgba(18,19,19,.78)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:'4', padding:'10px', boxSizing:'border-box'}); mapEl.dataset.hollowMap = '1';
    const card = el('div', {background:'#EDE9D8', color:'#121313', borderRadius:'16px', border:'3px solid #121313', padding:'12px 14px', width:'min(640px, 100%)', maxHeight:'100%', overflow:'auto', boxSizing:'border-box', font:'500 14px "Uncut Sans",system-ui,sans-serif'});
    const head = el('div', {display:'flex', alignItems:'center', marginBottom:'8px'}); head.append(el('div', {font:'900 20px "Uncut Sans",system-ui,sans-serif', flex:'1'}, 'The Hollow Map'));
    const x = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 12px', borderRadius:'10px', border:'2px solid #121313', background:'#fff', cursor:'pointer'}, 'Close'); x.dataset.mapClose = '1'; x.onclick = closeMap; head.append(x);
    const cv = el('canvas', {display:'block', width:'100%', borderRadius:'12px', border:'3px solid #121313', boxSizing:'border-box', cursor:'pointer', touchAction:'manipulation'}); const info = el('div', {marginTop:'10px', minHeight:'96px'});
    const paint = () => { drawMap(cv); info.innerHTML = ''; const id = sel, L = LV[id], open = isOpen(G, id), here = id == cur(), m = G.lv.maps[id];
      info.append(el('div', {font:'900 17px "Uncut Sans",system-ui,sans-serif'}, L.n)); info.append(el('div', {margin:'3px 0'}, L.say)); if (L.rule && open) info.append(el('div', {margin:'3px 0', color:'#5a4a2a'}, L.rule));
      const st = el('div', {margin:'6px 0', font:'800 14px "Uncut Sans",system-ui,sans-serif'}); st.dataset.lvState = id;
      if (here) st.textContent = 'You are here. Making ' + fmt(liveRate()*60) + ' coins a minute.'; else if (open) st.textContent = m ? 'Running at ' + fmt((Number(m.mr) || 0)*60) + ' coins a minute while you are away from it.' : 'Open. Nothing built here yet.'; else st.textContent = L.soon ? 'Locked. ' + unlockWhy(G, id) : 'Locked. To open it: own all four plots at Home and pay ' + fmt(unlockCost()) + ' coins.'; info.append(st);
      const mk = (txt, bg, fn, tag) => { const b = el('button', {font:'900 15px "Uncut Sans",system-ui,sans-serif', padding:'10px 18px', borderRadius:'999px', border:'2px solid #121313', background:bg, color:bg == '#00B451' ? '#fff' : '#121313', cursor:'pointer', marginRight:'8px'}, txt); b.dataset[tag] = id; b.onclick = fn; info.append(b); };
      if (open && !here) mk('Travel to ' + L.n, '#00B451', () => { closeMap(); travel(id); }, 'lvGo');
      if (!open && !L.soon) { const why = unlockWhy(G, id); mk('Open ' + L.n + ' · ' + fmt(unlockCost()) + ' coins', why ? '#cfc8b4' : '#F9BF01', () => { const w2 = unlock(id); if (w2) { st.textContent = w2; return; } paint(); k.say(L.n + ' is open!', 3); }, 'lvOpen'); if (why) info.append(el('div', {marginTop:'6px', color:'#8a2a1a', font:'700 13px "Uncut Sans",system-ui,sans-serif'}, why)); }
      if (here && id != 'home') { const L = linkOf(G), hs = homeStore(G), sr = G.lv.hsr || {}, box = el('div', {marginTop:'10px', padding:'8px 10px', borderRadius:'12px', border:'2px solid #121313', background:'#fff'}); box.dataset.lvLink = '1';
        box.append(el('div', {font:'900 14px "Uncut Sans",system-ui,sans-serif'}, 'Home supply (' + L.length + ' of ' + linkMax() + ')')); box.append(el('div', {fontSize:'12px', color:'#5a4a2a', margin:'2px 0 6px'}, 'Pick up to ' + linkMax() + ' kinds of thing. What Home’s dock store holds of them comes to this level’s dock store, and more keeps arriving.'));
        const chip = (k, on) => { const b = el('button', {display:'inline-flex', alignItems:'center', gap:'5px', font:'700 12px "Uncut Sans",system-ui,sans-serif', padding:'5px 9px', margin:'0 6px 6px 0', borderRadius:'10px', border:'2px solid #121313', background:on ? '#D5F367' : '#EDE9D8', color:'#121313', cursor:'pointer'}); if (CX.icon) b.append(CX.icon(k, 18));
          b.append(el('span', null, K().IT[k].n + (on ? ' · ' + fmt(G.store[k] || 0) + ' here · take off' : ' · ' + fmt(hs[k] || 0) + ' at Home' + (sr[k] ? ', +' + (Math.round(sr[k]*600)/10) + ' a minute' : '')))); b.dataset[on ? 'linkOff' : 'linkOn'] = k; b.onclick = () => { const w = linkSet(k, !on); if (w) K().say(w, 3); paint(); }; return b; };
        L.forEach(k => box.append(chip(k, true))); const more = Object.keys(K().IT).filter(k => !L.includes(k) && ((hs[k] || 0) > 0 || (sr[k] || 0) > 0));
        if (more.length) { box.append(el('div', {fontSize:'12px', font:'800 12px "Uncut Sans",system-ui,sans-serif', margin:'2px 0 4px'}, 'At Home’s dock:')); more.forEach(k => box.append(chip(k, false))); } else if (!L.length) box.append(el('div', {fontSize:'12px'}, 'Home’s dock store is empty. At Home, tap the dock or a machine card and choose what the dock should keep.')); info.append(box); }
      if (CX.lvInfo) try { CX.lvInfo(info, el, id, here, open, paint); } catch (e) {}
      if (id == cur() && parked(G).length) info.append(el('div', {marginTop:'8px', color:'#5a4a2a'}, 'Your other levels together: ' + fmt(parkedRate(G)*60) + ' coins a minute' + (awayLv > 0 ? ' (+' + fmt(awayLv) + ' while you were away).' : '.'))); };
    cv.onclick = e => { const r = cv.getBoundingClientRect(), s = r.width/MW, px = (e.clientX - r.left)/s, py = (e.clientY - r.top)/s; let best = null, bd = 46; ORDER.forEach(id => { const d = Math.hypot(px - POS[id][0], py - POS[id][1] - 8); if (d < bd) { bd = d; best = id; } }); if (best) { sel = best; paint(); } };
    card.append(head, cv, info); mapEl.append(card); mapEl.addEventListener('pointerdown', e => { if (e.target == mapEl) closeMap(); }); k.ov.append(mapEl); paint(); };
  CX.lv = {LV, ORDER, PM, get UNLOCK() { return unlockCost(); }, linkMax, linkSet, LINK_CAP, _came:v => { cameAt = v; }, cur, travel, unlock, unlockWhy:id => unlockWhy(K().G, id), isOpen:id => isOpen(K().G, id), openMap, closeMap, parkedRate:() => parkedRate(K().G), pick:id => { sel = id; if (mapEl) openMap(); }, _rate:v => { prevMr = v; cameAt = K().now(); }, POS, MW, MH};
})();
