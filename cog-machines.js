// Wilderland Arcade · COG HOLLOW machine upgrades and cards (cog-machines.js, 31h, Stage 1 of Jonah's "upgrades, materials, quests, sorting" brief, Dec 10).
// Every machine, the Gatherer, the Truck Dock and the Picker Arm goes from Mk I to Mk V (arms to Mk III); belts go Belt, Fast Belt, Express Belt.
//   Each level: faster and bigger buffers. Perks: Gatherer Mk III digs 2 ores at a time · Smelter Mk IV smelts two at once · Wire Mill Mk IV makes 3 wire a plate
//   · Gear Press Mk V: 1 press in 5 makes a bonus gear · Assembler Mk V: 1 clockwork in 10 comes with a free extra one · Dock: +6% sale price a level, Mk V clockwork +25%.
// Upgrades cost coins AND your own products. Products come from the Truck Dock's STORE: the dock keeps the things you ask it to keep (one tap on an
//   upgrade card: "Keep what it needs") instead of selling them, and goes back to selling once you have paid.
// Cards: tap a building (or use Look, key I) to see what it does now, what the next level gives and the cost; machines also pick which side each product comes out.
// Saved fields (old saves just lack them): b.mk, b.spent, b.os {item: side}; G.store {item: n}, G.keep {item: n}.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K, Gx = () => CX.K.G;
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  const isM = b => b.t == 'gath' || !!(CX.K && CX.K.BD[b.t] && CX.K.BD[b.t].rec);   /* 31m: every machine with recipes (the Factory machines too) */
  const RS = id => !!(CX.rs && CX.rs(id));   /* 31o: research (cog-business.js) */
  const maxMk = b => b.t == 'belt' ? (RS('hyper') ? 4 : 3) : b.t == 'arm' ? 3 : (isM(b) || b.t == 'dock') ? (RS('master') && b.t != 'dock' ? 6 : 5) : (b.t == 'boiler' || b.t == 'wheel') ? 5 : 1;   /* 32b: Boilers and Water Wheels go to Mk V */
  const mk = b => b.mk || 1;
  const BELT_N = ['Belt', 'Fast Belt', 'Express Belt', 'Hyper Belt'], BELT_X = [1, 1.5, 2.2, 3];
  // the cost of going from level m to m+1
  const MAT = [null, {iron_plate:5}, {iron_plate:10, gear:4}, {gear:10, wire:20}, {clock:4, gear:10}, {circuit:4, steam_engine:1}];   /* Mk VI (research Master Craft) */
  const cost = (b, m) => { m = m || mk(b);
    if (b.t == 'belt') return m == 1 ? {c:2, m:{iron_plate:1}} : m == 2 ? {c:4, m:{gear:1}} : {c:8, m:{bolt:2}};
    if (b.t == 'arm') return m == 1 ? {c:60, m:{gear:4}} : {c:150, m:{gear:8, wire:10}};
    if (b.t == 'dock') return {c:[0, 100, 300, 900, 2500][m], m:MAT[m]};
    return {c:K().BD[b.t].cost*[0, 2, 4, 8, 16, 32][m], m:MAT[m]}; };
  const PERK = {furnace:{4:'Makes no slag'}, gath:{3:'Digs 2 ores at a time'}, smelt:{4:'Smelts two at once'}, wire:{4:'Makes 3 wire from each plate'}, press:{5:'1 press in 5 makes a bonus gear'}, asm:{5:'1 clockwork in 10 comes with a free extra one'}, dock:{5:'Clockwork sells for 25% more'}};
  // ---------- the numbers the game asks for ----------
  CX.spd = b => isM(b) ? 1 + .35*(mk(b) - 1) : 1;
  CX.buf = b => isM(b) ? 2*(mk(b) - 1) : 0;
  CX.dig = b => b.t == 'gath' && mk(b) >= 3 ? 2 : 1;
  CX.two = b => b.t == 'smelt' && mk(b) >= 4;
  CX.outN = (b, k, n) => { if (b.t == 'wire' && k == 'wire' && mk(b) >= 4) return n + 1; if (b.t == 'press' && k == 'gear' && mk(b) >= 5 && Math.random() < .2) return n + 1; if (b.t == 'asm' && k == 'clock' && mk(b) >= 5 && Math.random() < .1) return n + 1; return n; };
  CX.beltSp = b => BELT_X[Math.min(3, mk(b) - 1)]*(RS('oil') ? 1.15 : 1);
  const dock = () => Object.values(Gx().b).find(b => b.t == 'dock');
  CX.sell = k => { const d = dock(), m = d ? mk(d) : 1; return (1 + .06*(m - 1))*(k == 'clock' && m >= 5 ? 1.25 : 1); };
  CX.keep = k => { const G = Gx(); G.keep = G.keep || {}; G.store = G.store || {}; if ((G.keep[k] || 0) > (G.store[k] || 0)) { G.store[k] = (G.store[k] || 0) + 1; return true; } return false; };
  CX.refund = b => Math.floor((b.spent || 0)/2);
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  CX.tint = (b, col) => { const m = mk(b) - 1; if (!m || col[0] != '#') return col; const [r, g, bb] = hex(col), f = .07*m; return 'rgb(' + [r, g, bb].map(v => Math.round(v + (255 - v)*f)).join(',') + ')'; };
  // Mk II to V on the machine: brass rivets (one a level), a chimney from Mk III, a gold band at Mk V
  CX.deco = (b, x, y, t) => { const m = mk(b); if (m < 2) return; const k = K(), g = k.g, ts = k.ts;
    for (let i = 0; i < m - 1; i++) k.circ(x + ts*.2 + i*ts*.12, y + ts*.16, Math.max(1.5, ts*.045), '#E8C25A');
    if (m >= 3) { g.fillStyle = '#4a3a3a'; g.fillRect(x + ts*.72, y + ts*.02, ts*.12, ts*.2); if (!(k.ov && CX.low())) { const a = (t*.8) % 1; g.fillStyle = 'rgba(230,225,215,' + (.45*(1 - a)) + ')'; g.beginPath(); g.arc(x + ts*.78 + a*4, y - a*ts*.3, ts*(.05 + a*.07), 0, TAU); g.fill(); } }
    if (m >= 5) { g.strokeStyle = '#F9BF01'; g.lineWidth = 2.5; k.rr(x + 2, y + 2, ts - 4, ts - 4, 8); g.stroke(); }
    g.fillStyle = 'rgba(18,19,19,.75)'; g.font = '900 ' + Math.max(8, Math.round(ts*.2)) + 'px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'right'; g.fillText(ROMAN[m], x + ts - 5, y + ts - 12); };
  CX.low = () => false;
  // ---------- the store at the dock ----------
  // 31s BUG FIX (Jonah: "it always says store 0 and I have 120" in a Storage Chest): upgrades count and use what is in your Storage Chests too (the dock store first, then chests).
  // 36m (Jonah Dec 17: "when I click upgrade machines and I have a lot of them the page lags or becomes unresponsive"): EVERY upgrade saved the whole
  // factory and rescanned every chest. CX.bulkUp(true) turns both off for a batch (chests listed once); the caller saves once at the end.
  let bulk = false, chestC = null; CX.bulkUp = on => { bulk = !!on; chestC = null; };
  const chests = () => bulk ? (chestC || (chestC = Object.values(Gx().b || {}).filter(b => b.t == 'chest' && b.st))) : Object.values(Gx().b || {}).filter(b => b.t == 'chest' && b.st);
  // 35m (Jonah Dec 16: "anything in the chests is in the dock store too"): what a level holds of q = its dock store + its Storage Chests; taking uses the
  // dock store first, then the chests. Used by projects, the Clockwork Heart and Freight Yards (upgrades already counted chests).
  CX.haveAll = (G, q) => Math.floor(((G.store && G.store[q]) || 0) + Object.values(G.b || {}).reduce((a, b) => a + (b.t == 'chest' && b.st ? b.st[q] || 0 : 0), 0));
  CX.takeAll = (G, q, n) => { let left = n; G.store = G.store || {}; const s0 = Math.min(left, Math.floor(G.store[q] || 0)); if (s0 > 0) { G.store[q] -= s0; left -= s0; } for (const b of Object.values(G.b || {})) { if (left <= 0) break; if (b.t != 'chest' || !b.st || !(b.st[q] > 0)) continue; const t = Math.min(left, b.st[q]); b.st[q] -= t; if (!b.st[q]) delete b.st[q]; left -= t; } return n - left; };
  const avail = k => { const G = Gx(); return (G.store && G.store[k] || 0) + chests().reduce((a, b) => a + (b.st[k] || 0), 0); };
  CX.avail = avail;
  const have = m => Object.entries(m || {}).every(([k, n]) => avail(k) >= n);
  const keepFor = m => { const G = Gx(); G.keep = G.keep || {}; for (const [k, n] of Object.entries(m || {})) G.keep[k] = Math.max(G.keep[k] || 0, n); };
  const spend = (c, m) => { const G = Gx(); G.coins -= c; G.store = G.store || {}; G.keep = G.keep || {}; for (const [k, n] of Object.entries(m || {})) { let need = n; const fromStore = Math.min(need, G.store[k] || 0); G.store[k] = (G.store[k] || 0) - fromStore; need -= fromStore; if (G.keep[k]) G.keep[k] = Math.max(0, G.keep[k] - fromStore);
      for (const b of chests()) { if (need <= 0) break; const t = Math.min(need, b.st[k] || 0); if (!t) continue; b.st[k] -= t; if (!b.st[k]) delete b.st[k]; need -= t; } } };
  // the belts joined to this one, front and back, that are at the same level (a "line")
  const line = b0 => { const G = Gx(), k = K(), out = [b0], seen = new Set([b0]); let go = true; while (go) { go = false; for (const b of [...out]) { for (const [dx, dy] of k.DIRS) { const n = G.b[k.key(b.x + dx, b.y + dy)]; if (!n || n.t != 'belt' || seen.has(n) || mk(n) != mk(b0)) continue;
    const intoN = b.x + k.DIRS[b.d][0] == n.x && b.y + k.DIRS[b.d][1] == n.y, intoB = n.x + k.DIRS[n.d][0] == b.x && n.y + k.DIRS[n.d][1] == b.y; if (intoN || intoB) { seen.add(n); out.push(n); go = true; } } } if (out.length > 400) break; } return out; };
  // ---------- upgrading ----------
  CX.canUp = b => mk(b) < maxMk(b);
  CX.upgrade = (b, all) => { if (!CX.canUp(b)) return 'Already at the top level'; const list = all && b.t == 'belt' ? line(b) : [b], one = cost(b), n = list.length, c = one.c*n, m = {}; for (const [k, v] of Object.entries(one.m || {})) m[k] = v*n;
    const G = Gx(); if (G.coins < c) return 'Not enough coins (' + c + ' needed)'; if (!have(m)) return 'Your dock store and chests: it needs ' + Object.entries(m).map(([k, v]) => v + ' ' + K().IT[k].n.toLowerCase()).join(' and ');
    spend(c, m); for (const x of list) { x.mk = mk(x) + 1; x.spent = (x.spent || 0) + one.c; } G.ups = (G.ups || 0) + n; if (!bulk) K().save(); return ''; };
  CX.mkOf = mk; CX.cost = cost; CX.line = line; CX.maxMk = maxMk;
  // ---------- cards ----------
  let card = null, cardB = null;
  CX.cardOpen = () => !!card; CX.cardClose = () => { if (card) card.remove(); card = null; cardB = null; };
  setInterval(() => { try { if (card && cardB && cardB.t && Gx() && !Object.values(Gx().b || {}).includes(cardB)) CX.cardClose(); } catch (e) {} }, 500);   /* 31u: a card whose machine was removed closes by itself */
  const btn = (txt, on, st) => { const b = K().el('button', Object.assign({font:'800 13px "Uncut Sans",system-ui,sans-serif', padding:'8px 12px', borderRadius:'10px', border:'2px solid #121313', background:'#D5F367', color:'#121313', cursor:'pointer', margin:'3px 4px 3px 0'}, st || {}), txt); b.onclick = on; return b; };
  CX.btn = btn;
  CX.icon = (k, s) => { const c = document.createElement('canvas'), d = window.devicePixelRatio || 1; s = s || 26; c.width = c.height = s*d; c.style.width = c.style.height = s + 'px'; c.style.verticalAlign = 'middle'; const x = c.getContext('2d'); x.scale(d, d); const kk = K(), g0 = kk.g; kk.g = x; try { kk.item(k, s/2, s/2, s*.32); } finally { kk.g = g0; } c.dataset.icon = k; return c; };
  const matTxt = m => Object.entries(m || {}).map(([k, v]) => { const G = Gx(); return v + ' ' + K().IT[k].n.toLowerCase() + ' (you have ' + avail(k) + ')'; }).join(', ');
  const nameOf = b => b.t == 'belt' ? BELT_N[mk(b) - 1] : (K().BD[b.t] ? K().BD[b.t].n : b.t) + (maxMk(b) > 1 ? ' Mk ' + ROMAN[mk(b)] : '');
  const nowTxt = b => { const k = K(); if (b.t == 'belt') return 'Carries things at ' + BELT_X[mk(b) - 1] + 'x belt speed.';
    if (b.t == 'dock') return 'Sells everything that reaches it' + (mk(b) > 1 ? ' for ' + Math.round((CX.sell('gear') - 1)*100) + '% more' : '') + '. Things you ask it to keep go into its store for upgrades.';
    if (b.t == 'gath') return 'Digs ' + CX.dig(b) + ' ore every ' + (k.GATH_T/CX.spd(b)).toFixed(1) + ' s.';
    if (b.t == 'boiler') { const f = CX.pwMk ? CX.pwMk(b) : 1; return 'Gives ' + Math.round(30*f) + ' power while it burns: 1 coal and 1 water every ' + (5/f).toFixed(1) + ' s. Holds ' + (6 + 4*(mk(b) - 1)) + ' of each.'; }
    if (b.t == 'wheel') return 'Goes on water: ' + Math.round(10*(CX.pwMk ? CX.pwMk(b) : 1)) + ' power, always.';
    if (isM(b)) return k.BD[b.t].d + ' Works ' + (+CX.spd(b).toFixed(2)) + 'x as fast, holds ' + k.bufOf(b) + ' of each.' + Object.entries(PERK[b.t] || {}).filter(([l]) => mk(b) >= +l).map(([, p]) => ' ' + p + '.').join('');
    return k.BD[b.t] ? k.BD[b.t].d : ''; };
  const nextTxt = b => { const m = mk(b) + 1; if (b.t == 'belt') return BELT_N[m - 1] + ': ' + BELT_X[m - 1] + 'x belt speed.'; if (b.t == 'arm') return 'Mk ' + ROMAN[m] + ': swings faster.'; if (b.t == 'boiler') return 'Mk ' + ROMAN[m] + ': ' + Math.round(30*(1 + .6*(m - 1))) + ' power, burns coal and water ' + (1 + .6*(m - 1)).toFixed(1) + 'x as fast.'; if (b.t == 'wheel') return 'Mk ' + ROMAN[m] + ': ' + Math.round(10*(1 + .6*(m - 1))) + ' power.';
    if (b.t == 'dock') return 'Mk ' + ROMAN[m] + ': sells for ' + Math.round(6*(m - 1)) + '% more' + (PERK.dock[m] ? '. ' + PERK.dock[m] : '') + '.';
    return 'Mk ' + ROMAN[m] + ': ' + (+(1 + .35*(m - 1)).toFixed(2)) + 'x as fast, holds ' + (K().BUF + 2*(m - 1)) + (PERK[b.t] && PERK[b.t][m] ? '. NEW: ' + PERK[b.t][m] : '') + '.'; };
  CX.card = b => { CX.cardClose(); const k = K(), G = Gx(), el = k.el; cardB = b;
    card = el('div', {position:'absolute', right:'12px', top:((CX.barBottom && CX.barBottom()) || 56) + 8 + 'px', width:'min(380px, calc(100% - 24px))', maxHeight:'calc(100% - ' + (((CX.barBottom && CX.barBottom()) || 56) + 84) + 'px)', overflowY:'auto', background:'#EDE9D8', color:'#121313', borderRadius:'16px', border:'3px solid #121313', padding:'14px 16px', font:'500 14px "Uncut Sans",system-ui,sans-serif', lineHeight:'1.4', zIndex:'4', boxShadow:'0 6px 0 rgba(0,0,0,.35)', boxSizing:'border-box'}); card.dataset.card = b.t;
    const head = el('div', {display:'flex', alignItems:'center', gap:'8px'}); head.append(el('div', {font:'900 19px "Uncut Sans",system-ui,sans-serif', flex:'1'}, nameOf(b))); const x = btn('Close', CX.cardClose, {background:'#121313', color:'#fff', margin:'0'}); x.dataset.cardClose = '1'; head.append(x); card.append(head);
    card.append(el('p', {margin:'6px 0'}, nowTxt(b)));
    // upgrade
    if (maxMk(b) > 1) { const sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'});
      if (CX.canUp(b)) { const c = cost(b); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Next: ' + nextTxt(b)));
        sec.append(el('div', {margin:'4px 0'}, 'Costs ' + c.c + ' coins' + (c.m ? ' + ' + matTxt(c.m) : '') + (b.t == 'belt' ? ' a belt' : '')));
        const go = (all) => { const why = CX.upgrade(b, all); if (why) { k.say(why); } else { k.say(all ? 'The whole line is upgraded' : 'Upgraded to ' + nameOf(b), 2); } CX.card(b); };
        const ub = btn(b.t == 'belt' ? 'Upgrade this belt' : 'Upgrade', () => go(false)); ub.dataset.up = '1'; sec.append(ub);
        if (b.t == 'belt') { const n = line(b).length; const lb = btn('Upgrade the line (' + n + ' belts)', () => go(true)); lb.dataset.upLine = '1'; sec.append(lb); }
        if (c.m && !have(c.m)) { const kb = btn('Keep what it needs at the dock', () => { keepFor(b.t == 'belt' ? Object.fromEntries(Object.entries(c.m).map(([q, v]) => [q, v*line(b).length])) : c.m); k.say('The Truck Dock will keep those instead of selling them', 2.5); CX.card(b); }, {background:'#F9BF01'}); kb.dataset.keepNeed = '1'; sec.append(kb); } }
      else sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Top level reached.'));
      card.append(sec); }
    // which side each product comes out (machines)
    const gOut = b.t == 'gath' && k.nodeAt ? k.nodeAt(b.x, b.y) : null;   /* 32b (Jonah: "I can't select where gatherers output their materials"): Gatherers get the side buttons too */
    if ((k.BD[b.t] && k.BD[b.t].rec) || gOut) { const outs = gOut ? [gOut] : b.t == 'factorium' ? (b.rc != null && k.BD.factorium.rec[b.rc] ? Object.keys(k.BD.factorium.rec[b.rc].out) : []) : [...new Set(k.BD[b.t].rec.flatMap(r => Object.keys(r.out)))],   /* the Factorium: only the item picked */ sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Which side it comes out (tap one or more; Any takes turns)'));
      const AR = ['→', '↓', '←', '↑'];
      for (const o of outs) { const row = el('div', {display:'flex', alignItems:'center', gap:'2px', flexWrap:'wrap'}); row.append(CX.icon(o), el('span', {margin:'0 6px', minWidth:'78px'}, k.IT[o].n)); const v0 = b.os && b.os[o], cur = v0 == null ? [] : Array.isArray(v0) ? v0 : [v0];   /* 31x: pick one side or several (tap again to take one off); Any = every side, in turn */
        [-1, 0, 1, 2, 3].forEach(d => { const on = d < 0 ? !cur.length : cur.includes(d); const sb = btn(d < 0 ? 'Any' : AR[d], () => { b.os = b.os || {}; if (d < 0) delete b.os[o]; else { const L2 = cur.includes(d) ? cur.filter(x => x != d) : [...cur, d].sort(); if (L2.length && L2.length < 4) { b.os[o] = L2; b.osAt = b.made || 0; } else delete b.os[o]; } k.save(); CX.card(b); }, {background:on ? '#121313' : '#fff', color:on ? '#fff' : '#121313', padding:'5px 9px'}); sb.dataset.os = o + ':' + d; row.append(sb); }); sec.append(row); }
      card.append(sec); }
    // the dock's store
    if (b.t == 'dock') { const sec = el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}); sec.append(el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Store (kept for upgrades)'));
      G.store = G.store || {}; G.keep = G.keep || {}; const ks = Object.keys(k.IT).filter(q => !/ore$|^coal$/.test(q));
      for (const q of ks) { const row = el('div', {display:'flex', alignItems:'center', gap:'4px'}); row.append(CX.icon(q), el('span', {flex:'1'}, k.IT[q].n + ': ' + (G.store[q] || 0) + (G.keep[q] ? ' (keeping up to ' + G.keep[q] + ')' : '')));
        const on = (G.keep[q] || 0) > 0, kb = btn(on ? 'Stop keeping' : 'Keep 20', () => { G.keep[q] = on ? 0 : Math.max(20, G.store[q] || 0); k.save(); CX.card(b); }, {background:on ? '#fff' : '#D5F367', padding:'5px 9px'}); kb.dataset.keep = q; row.append(kb); sec.append(row); }
      const sb = btn('Sell everything in the store', () => { let got = 0; for (const q of ks) { const n = G.store[q] || 0; if (!n) continue; got += n*k.IT[q].v*CX.sell(q); G.store[q] = 0; G.keep[q] = 0; } G.coins += got; G.earned = (G.earned || 0) + got; k.say('+' + Math.floor(got) + ' coins', 2); k.save(); CX.card(b); }, {background:'#fff'}); sb.dataset.sellStore = '1'; sec.append(sb); card.append(sec); }
    if (CX.cardMore) CX.cardMore(b, card);   /* filters and sides for the Move tools (cog-belts.js) */
    k.ov.append(card); };
  // 31n: a card with any content (buying land, the jam list), in the same place as the building cards
  CX.panel = (title, tag, fill) => { CX.cardClose(); const k = K(), el = k.el; card = el('div', {position:'absolute', right:'12px', top:((CX.barBottom && CX.barBottom()) || 56) + 8 + 'px', width:'min(380px, calc(100% - 24px))', maxHeight:'calc(100% - ' + (((CX.barBottom && CX.barBottom()) || 56) + 84) + 'px)', overflowY:'auto', background:'#EDE9D8', color:'#121313', borderRadius:'16px', border:'3px solid #121313', padding:'14px 16px', font:'500 14px "Uncut Sans",system-ui,sans-serif', lineHeight:'1.4', zIndex:'4', boxShadow:'0 6px 0 rgba(0,0,0,.35)', boxSizing:'border-box'}); card.dataset.card = tag;
    const head = el('div', {display:'flex', alignItems:'center', gap:'8px'}); head.append(el('div', {font:'900 19px "Uncut Sans",system-ui,sans-serif', flex:'1'}, title)); const x = btn('Close', CX.cardClose, {background:'#121313', color:'#fff', margin:'0'}); x.dataset.cardClose = '1'; head.append(x); card.append(head); fill(card, el); k.ov.append(card); };
  CX.cardB = () => cardB;
  // 36l (Jonah Dec 17: "make it so the recipes tab doesn't go away unless you close it"): CX.keepCard() takes the panel just opened OUT of the one-card
  // slot, so picking a tool, tapping a machine or opening another card no longer removes it. It moves to the left side; only its own Close (or
  // Escape, when no other card is open) removes it. Opening it again replaces it.
  let keepEl = null;
  CX.keepCard = () => { if (!card) return; const kept = card; card = null; cardB = null; if (keepEl && keepEl !== kept) keepEl.remove(); keepEl = kept; kept.dataset.kept = '1'; kept.style.right = 'auto'; kept.style.left = '12px';
    const x = kept.querySelector('[data-card-close]'); if (x) { const x2 = x.cloneNode(true); x2.removeAttribute('data-card-close'); x2.dataset.keptClose = '1'; x2.onclick = e => { e.stopPropagation(); kept.remove(); if (keepEl === kept) keepEl = null; }; x.replaceWith(x2); } };
  CX.keptOpen = () => !!(keepEl && keepEl.isConnected);
  CX.keptClose = () => { if (!CX.keptOpen()) return false; keepEl.remove(); keepEl = null; return true; };
  CX.loaded = G => { G.store = G.store || {}; G.keep = G.keep || {}; };
})();
