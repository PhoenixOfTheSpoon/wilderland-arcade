// Wilderland Arcade · COG HOLLOW crafts (cog-crafts.js, build 32b, Jonah Dec 10: "more constructs for other materials and make it clear how to make
// stuff like vases or clay or bricks or houses", "make it so you can see recipes", "go").
//   Raw: CLAY, from new clay patches (dig with a Gatherer).
//   Machines (the new "Crafts" tools): Potter's Wheel (H), Kiln, Sawmill, Stonecutter, Builder's Yard.
//   Things: pot, vase, tile, beam, stone block; the big builds Cottage, Well, House and Clock Tower (worth a lot at the dock).
//   The RECIPE BOOK (the "Recipes" button, top right): every thing, what makes it and from what; tap one to see the whole chain back to the patches.
//   Splitter versions: on a Splitter's card, "Sides" (left and right of its arrow, as before) or "Front and sides" (three ways).
// Nothing old changes: new patches only add places to dig; old machines keep their recipes.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, TAU = Math.PI*2, K = () => CX.K;
  const IT2 = {
    clay:{n:'Clay', v:1, c:'#b0704a'}, pot:{n:'Pot', v:8, c:'#c0784a'}, vase:{n:'Vase', v:22, c:'#5a8ac8'}, tile:{n:'Roof Tile', v:2, c:'#b84a3a'},
    beam:{n:'Beam', v:6, c:'#9a6a3a'}, stone_block:{n:'Stone Block', v:4, c:'#a8a098'},
    cottage:{n:'Cottage', v:120, c:'#e8c88a'}, well:{n:'Well', v:110, c:'#8a929e'}, house:{n:'House', v:320, c:'#d8a46a'}, clock_tower:{n:'Clock Tower', v:650, c:'#c8b088'}};
  // clay patches on the home land (old patches untouched; something already built there keeps working)
  const NODES2 = [[1, 11, 'clay'], [2, 11, 'clay'], [3, 12, 'clay'], [19, 3, 'water'], [0, 6, 'water']];   /* 32e (Jonah: "only one water source on the entire map"): two more water spots on Home */
  const BD2 = {
    potter:{n:"Potter's Wheel", cost:160, key:'h', grp:'craft', col:'#a8603a', d:'Shapes clay: 2 clay make a pot; 3 clay and a water make a vase.', rec:[{in:{clay:2}, out:{pot:1}, t:2}, {in:{clay:3, water:1}, out:{vase:1}, t:3}]},
    kiln:{n:'Kiln', cost:140, grp:'craft', col:'#8a3a2a', d:'Bakes clay with a coal: 3 bricks, or 4 roof tiles.', rec:[{in:{clay:2, coal:1}, out:{brick:3}, t:2.5}, {in:{clay:2, coal:1}, out:{tile:4}, t:2.5}]},
    sawmill:{n:'Sawmill', cost:120, grp:'craft', col:'#7a5a32', d:'Cuts wood: 1 wood makes 3 planks, or 2 wood make a beam.', rec:[{in:{wood:1}, out:{plank:3}, t:1.5}, {in:{wood:2}, out:{beam:1}, t:2}]},
    cutter:{n:'Stonecutter', cost:120, grp:'craft', col:'#6a6a72', d:'Cuts 2 stone into a stone block.', rec:[{in:{stone:2}, out:{stone_block:1}, t:2}]},
    yard:{n:"Builder's Yard", cost:600, grp:'craft', col:'#c89a4a', d:'Builds whole buildings: Cottage, Well, House, Clock Tower. Pick one on its card, or it builds whatever it has everything for.', rec:[
      {in:{plank:6, brick:6, glass:1}, out:{cottage:1}, t:8}, {in:{stone_block:6, pot:2, bolt:4}, out:{well:1}, t:6},
      {in:{brick:12, beam:4, tile:8, glass:2, vase:1}, out:{house:1}, t:12}, {in:{stone_block:12, brick:10, clock:2, glass:2}, out:{clock_tower:1}, t:16}]}};
  let done = false;
  const init = () => { const k = K(); if (!k || done || !k.BD || !k.IT) return; done = true;
    Object.assign(k.IT, IT2); for (const n of NODES2) if (!k.NODES.some(o => o[0] == n[0] && o[1] == n[1])) k.NODES.push(n);
    Object.assign(k.BD, BD2); const at = k.TOOLS.indexOf('del'); k.TOOLS.splice(at < 0 ? k.TOOLS.length : at, 0, ...Object.keys(BD2).filter(t => !k.TOOLS.includes(t))); };
  CX.BD2 = BD2; CX.IT2 = IT2;

  // ---------- the Recipe Book ----------
  const EL = (el, tag, st, kids) => { const d = el(tag, st); if (Array.isArray(kids)) d.append(...kids); else if (kids != null) d.textContent = kids; return d; };   // k.el takes text only
  const makers = q => { const k = K(), out = []; for (const [t, b] of Object.entries(k.BD)) if (!b.anyRaw) (b.rec || []).forEach((r, i) => { if (r.out[q]) out.push({t, i, r}); }); return out; };
  const patchOf = q => K().NODES.some(n => n[2] == q) || !!(CX.rawNote && CX.rawNote[q]);   /* 33n: CX.rawNote[kind] = a raw thing with no patch of its own (Ignonite: a bought deposit only) */
  CX.makers = makers;
  // 32g (Jonah: "WHAT AND WHERE IS A lathe"): every recipe says which tab the machine is on, or when it unlocks
  CX.whereIs = t => { try { const k = K(), b = k.BD[t], G = k.G; if (!b) return null; const tab = {proc:'Processing', adv:'Factory', craft:'Crafts', deep:'Deep', move:'Move'}[b.grp] || 'Make', key = b.key ? ' (key ' + String(b.key).toUpperCase() + ')' : '';
      if (b.unl != null && CX.qProg && CX.qProg(G) < b.unl) { const goalsLeft = Math.max(0, k.GOALS.length - (G.goal || 0)), done = Math.max(0, CX.qProg(G));
        return {lock:1, txt:'The ' + b.n + ' is not unlocked yet. It arrives when you finish quest ' + b.unl + (goalsLeft ? ' (first finish the ' + goalsLeft + ' starter goal' + (goalsLeft > 1 ? 's' : '') + ' left, then the quests)' : ' (you have finished ' + done + ')') + '. It will be on the ' + tab + ' tab at the bottom.'}; }
      return {lock:0, txt:'Find the ' + b.n + ' on the ' + tab + ' tab at the bottom' + key + '. Costs ' + b.cost + ' coins.'}; } catch (e) { return null; } };
  const rowOf = (el, r) => { const kids = []; Object.entries(r.in).forEach(([q, n], j) => { if (j) kids.push(el('span', null, '+')); kids.push(el('span', null, n + ' '), CX.icon(q, 18)); });
    kids.push(el('span', {margin:'0 4px'}, '→')); Object.entries(r.out).forEach(([q, n]) => kids.push(el('span', null, n + ' '), CX.icon(q, 18))); return EL(el, 'div', {display:'flex', alignItems:'center', gap:'3px', flexWrap:'wrap', fontSize:'12px'}, kids); };
  const chain = (el, q, depth, seen) => { const k = K(), box = el('div', {marginLeft:depth ? '14px' : '0', borderLeft:depth ? '2px solid #d8d2c0' : 'none', paddingLeft:depth ? '8px' : '0'});
    const head = EL(el, 'div', {display:'flex', alignItems:'center', gap:'6px', fontWeight:'800', fontSize:'13px', marginTop:'4px'}, [CX.icon(q, 20), el('span', null, k.IT[q] ? k.IT[q].n : q)]); box.append(head);
    if (patchOf(q)) { box.append(el('div', {fontSize:'12px'}, (CX.rawNote && CX.rawNote[q]) || 'Dig it with a Gatherer on a ' + k.IT[q].n.toLowerCase() + ' patch.')); return box; }
    const M = makers(q); if (!M.length) { box.append(el('div', {fontSize:'12px'}, 'Comes in from contracts.')); return box; }
    const m = M[0]; box.append(el('div', {fontSize:'12px'}, 'Made in the ' + k.BD[m.t].n + ':'), rowOf(el, m.r)); { const w = CX.whereIs(m.t); if (w) { const d = el('div', {fontSize:'12px', fontWeight:'700', color:w.lock ? '#a83a2a' : '#3a6a2a'}, w.txt); d.dataset.where = m.t; box.append(d); } }
    if (depth < 6 && !seen.has(q)) { const s2 = new Set(seen); s2.add(q); for (const p of Object.keys(m.r.in)) box.append(chain(el, p, depth + 1, s2)); } return box; };
  CX.openRecipes = (focus) => { CX.panel(focus ? 'How to make it' : 'Recipe Book', 'recipes', (c, el) => { const k = K();
    if (focus) { c.append(el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', border:'2px solid #121313', borderRadius:'10px', padding:'4px 10px', background:'#fff', cursor:'pointer', marginBottom:'6px'}, '← All recipes'));
      c.lastChild.onclick = () => CX.openRecipes(); c.lastChild.dataset.rb = 'back'; c.append(chain(el, focus, 0, new Set()));
      const M = makers(focus); if (M.length > 1) { c.append(el('div', {fontWeight:'800', fontSize:'13px', marginTop:'8px'}, 'Other ways to make it')); M.slice(1).forEach(m => c.append(el('div', {fontSize:'12px'}, 'In the ' + k.BD[m.t].n + ':'), rowOf(el, m.r))); }
      return; }
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, 'Tap a thing to see how to make it, all the way back to the patches you dig.'));
    const groups = [['Dig it (patches)', q => patchOf(q)], ['Make it', q => !patchOf(q) && makers(q).length && k.IT[q].v < 100], ['Big builds and inventions', q => !patchOf(q) && makers(q).length && k.IT[q].v >= 100]];
    for (const [title, f] of groups) { c.append(el('div', {fontWeight:'800', fontSize:'14px', marginTop:'8px'}, title)); const g = el('div', {display:'flex', flexWrap:'wrap', gap:'4px'});
      Object.keys(k.IT).filter(f).sort((a, b) => k.IT[a].v - k.IT[b].v).forEach(q => { const b = EL(el, 'button', {display:'flex', alignItems:'center', gap:'4px', border:'2px solid #121313', borderRadius:'10px', padding:'3px 8px', background:'#fff', cursor:'pointer', font:'700 12px "Uncut Sans",system-ui,sans-serif'}, [CX.icon(q, 18), el('span', null, k.IT[q].n)]);
        b.dataset.rb = q; b.onclick = () => CX.openRecipes(q); g.append(b); }); c.append(g); } }); CX.keepCard && CX.keepCard(); };
  const addBtn = () => { try { const k = K(), box = document.querySelector('[data-biz]'); if (!box) return false; if (box.querySelector('[data-b="recipes"]')) return true;
      const b = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#D5F367', color:'#121313', cursor:'pointer'}, 'Recipes');
      b.dataset.b = 'recipes'; b.onclick = () => { CX.openRecipes(); b.blur(); }; box.prepend(b);
      const cb = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#F4E4C1', color:'#121313', cursor:'pointer'}, 'Code');
      cb.dataset.b = 'code'; cb.onclick = () => { CX.openCode(); cb.blur(); }; box.prepend(cb);
      try { const sp = window.WLCogSpare && window.WLCogSpare.info(); if (sp) { const ob = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#ff9ac8', color:'#121313', cursor:'pointer'}, 'Other factory'); ob.dataset.b = 'spare'; ob.onclick = () => { CX.openSpare(); ob.blur(); }; box.prepend(ob); } } catch (e) {}
      const db = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#c8a2e8', color:'#121313', cursor:'pointer'}, 'Deposits'); db.dataset.b = 'deps'; db.onclick = () => { CX.openDeps(); db.blur(); }; box.prepend(db);
      const mb = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#9ad0f5', color:'#121313', cursor:'pointer'}, 'Upgrade machines'); mb.dataset.b = 'upmach'; mb.onclick = () => { CX.openUpMach(); mb.blur(); }; box.prepend(mb);
      const ub = k.el('button', {font:'800 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 10px', borderRadius:'10px', border:'2px solid #121313', background:'#9ad0f5', color:'#121313', cursor:'pointer'}, 'Upgrade belts');
      ub.dataset.b = 'upbelts'; ub.onclick = () => { CX.openUpBelts(); ub.blur(); }; box.prepend(ub); k.layout && k.layout(); return true; } catch (e) { return true; } };
  // 32i (Jonah: "add an upgrade all belts button on top"): every belt goes up one level, lowest levels first, for as long as the coins and
  // the parts (dock store and chests) last. Same prices as upgrading them one by one.
  CX.upAllBelts = () => upAll(b => b.t == 'belt');
  // 32s (Jonah: "add an upgrade every machine button"): the same as Upgrade belts, for everything else that has levels (machines, Gatherers, power, the dock…)
  // 36m: one save at the end (CX.bulkUp), and the buttons run it in BATCHES in reading order (top row left to right, then the next row; Jonah: "like
  // a slide starting top going to the right then down"), 40 a frame, with a short flash on each upgraded tile, so the page never freezes.
  const order = (a, b) => a.y - b.y || a.x - b.x;
  const upAll = filt => { const k = K(), G = k.G, list = Object.values(G.b).filter(b => filt(b) && CX.canUp(b)).sort((a, b) => CX.mkOf(a) - CX.mkOf(b) || order(a, b)); let n = 0, why = '';
    if (CX.bulkUp) CX.bulkUp(true); try { for (const b of list) { const r = CX.upgrade(b); if (r) { why = r; if (/coins/.test(r)) break; continue; } n++; } } finally { if (CX.bulkUp) CX.bulkUp(false); } if (n) k.save(); return {n, left:list.length - n, why}; };
  const FL = new Map();   // tile key -> time it was upgraded (the sweep flash)
  CX.upSweep = (filt, onStep) => new Promise(res => { const k = K(), G = k.G, list = Object.values(G.b).filter(b => filt(b) && CX.canUp(b)).sort(order); let i = 0, n = 0, why = '', stop = false;
    const tick = () => { if (CX.bulkUp) CX.bulkUp(true); try { const end = Math.min(list.length, i + 40), t = performance.now(); for (; i < end && !stop; i++) { const b = list[i]; if (!G.b[k.key(b.x, b.y)]) continue; const r = CX.upgrade(b); if (r) { why = r; if (/coins/.test(r)) stop = true; continue; } n++; FL.set(b.x + ',' + b.y, {t, x:b.x, y:b.y}); } } finally { if (CX.bulkUp) CX.bulkUp(false); }
      if (onStep) try { onStep(i, list.length, n); } catch (e) {} if (i < list.length && !stop) requestAnimationFrame(tick); else { if (n) k.save(); res({n, left:list.length - n, why}); } };
    requestAnimationFrame(tick); });
  const ovF = CX.over2; CX.over2 = () => { if (ovF) ovF(); if (!FL.size) return; const k = K(), g = k.g, ts = k.ts, now = performance.now(); g.save(); g.lineWidth = Math.max(2, ts*.08); for (const [key, f] of FL) { const a = 1 - (now - f.t)/450; if (a <= 0) { FL.delete(key); continue; } const x = f.x, y = f.y; g.strokeStyle = 'rgba(213,243,103,' + a.toFixed(2) + ')'; g.strokeRect(k.ox + x*ts + 2, k.oy + y*ts + 2, ts - 4, ts - 4); } g.restore(); };
  const notBelt = b => b.t != 'belt';
  CX.upAllMach = () => upAll(notBelt);
  CX.openUpMach = (msg) => CX.panel('Upgrade machines', 'upmach', (c, el) => { const k = K(), G = k.G, all = Object.values(G.b).filter(b => notBelt(b) && CX.canUp(b)); let coins = 0; const parts = {};
    all.forEach(b => { const q = CX.cost(b); coins += q.c; for (const [i, v] of Object.entries(q.m || {})) parts[i] = (parts[i] || 0) + v; });
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, all.length ? all.length + ' machines can go up a level.' : 'Every machine is at the top level (or has no levels).'));
    if (all.length) { c.append(el('div', {fontSize:'13px', marginBottom:'8px'}, 'All of them at once costs ' + coins.toLocaleString() + ' coins' + (Object.keys(parts).length ? ' and ' + Object.entries(parts).map(([i, v]) => v + ' ' + k.IT[i].n.toLowerCase()).join(', ') + ' (from your dock store and chests)' : '') + '. If you have less, as many as you can pay for go up, lowest levels first. Belts are not included: use Upgrade belts.'));
      const go = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', height:'34px', padding:'0 14px', borderRadius:'10px', border:'2px solid #121313', background:'#D5F367', color:'#121313', cursor:'pointer'}, 'Upgrade every machine one level'); go.dataset.um = 'go';
      go.onclick = async () => { if (go.disabled) return; go.disabled = true; const t0 = go.textContent; const r = await CX.upSweep(notBelt, (i, N) => { go.textContent = 'Upgrading ' + i + ' of ' + N + '...'; }); go.textContent = t0; CX.openUpMach(r.n ? r.n + ' machine' + (r.n > 1 ? 's' : '') + ' upgraded.' + (r.left ? ' ' + r.left + ' left: ' + r.why : '') : 'None upgraded: ' + r.why); }; c.append(go); }
    if (msg) { const m = el('div', {font:'700 13px "Uncut Sans",system-ui,sans-serif', marginTop:'8px'}, msg); m.dataset.um = 'msg'; c.append(m); } });
  CX.openUpBelts = (msg) => CX.panel('Upgrade belts', 'upbelts', (c, el) => { const k = K(), G = k.G, belts = Object.values(G.b).filter(b => b.t == 'belt'), can = belts.filter(b => CX.canUp(b)); let coins = 0; const parts = {};
    can.forEach(b => { const q = CX.cost(b); coins += q.c; for (const [i, v] of Object.entries(q.m || {})) parts[i] = (parts[i] || 0) + v; });
    c.append(el('div', {fontSize:'13px', marginBottom:'6px'}, belts.length + ' belts. ' + (can.length ? can.length + ' can go up a level.' : 'All of them are at the top level.')));
    if (can.length) { c.append(el('div', {fontSize:'13px', marginBottom:'8px'}, 'All of them at once costs ' + coins.toLocaleString() + ' coins and ' + Object.entries(parts).map(([i, v]) => v + ' ' + k.IT[i].n.toLowerCase()).join(', ') + ' (from your dock store and chests). If you have less, as many as you can pay for go up, slowest belts first.'));
      const go = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', height:'34px', padding:'0 14px', borderRadius:'10px', border:'2px solid #121313', background:'#D5F367', color:'#121313', cursor:'pointer'}, 'Upgrade all belts one level'); go.dataset.ub = 'go';
      go.onclick = async () => { if (go.disabled) return; go.disabled = true; const t0 = go.textContent; const r = await CX.upSweep(b => b.t == 'belt', (i, N) => { go.textContent = 'Upgrading ' + i + ' of ' + N + '...'; }); go.textContent = t0; CX.openUpBelts(r.n ? r.n + ' belt' + (r.n > 1 ? 's' : '') + ' upgraded.' + (r.left ? ' ' + r.left + ' left: ' + r.why : '') : 'None upgraded: ' + r.why); }; c.append(go); }
    if (msg) { const m = el('div', {font:'700 13px "Uncut Sans",system-ui,sans-serif', marginTop:'8px'}, msg); m.dataset.ub = 'msg'; c.append(m); } });
  // 32n: a different factory from another device is never thrown away: it waits here as a spare, and this swaps the two
  CX.openSpare = () => CX.panel('Your other factory', 'spare', (c, el) => { const sp = window.WLCogSpare && window.WLCogSpare.info(); if (!sp) { c.append(el('div', null, 'There is no other factory saved.')); return; }
    c.append(el('div', {fontSize:'13px', marginBottom:'8px'}, 'A different factory was found on another device you played on. It has ' + sp.n + ' machines and belts and ' + sp.coins.toLocaleString() + ' coins' + (sp.at ? ', last saved ' + new Date(sp.at).toLocaleString() : '') + '.'),
      el('div', {fontSize:'13px', marginBottom:'8px'}, 'Switching keeps the factory you are in now as the other one, so you can always switch back. Nothing is deleted.'));
    const go = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', height:'34px', padding:'0 14px', borderRadius:'10px', border:'2px solid #121313', background:'#D5F367', color:'#121313', cursor:'pointer'}, 'Switch to that factory'); go.dataset.spare = 'go'; go.onclick = () => window.WLCogSpare.swap(); c.append(go); });
  // 32r (Jonah: "buy and place ore deposits and stuff for insane prices (coins)", answered: flat, by value, 50,000 to 250,000, every raw material).
  // Pick one in the Deposits panel, then tap an empty tile on your land. A bought deposit is a new patch for a Gatherer, kept in the save as G.dep and never removed.
  const DEP = [['water', 50000], ['sand', 50000], ['stone', 60000], ['wood', 60000], ['clay', 75000], ['coal', 100000], ['iron_ore', 125000], ['copper_ore', 125000], ['tin_ore', 175000], ['silver_ore', 250000], ['oil', 250000],
    ['salt', 150000, 'sunk'], ['kelp', 150000, 'sunk'], ['cobalt_ore', 300000, 'cold'], ['sulfur', 350000, 'ember'], ['skymetal', 600000, 'mesa']];   // 35m (Jonah Dec 16): every patch kind can be bought; a third value = only once that level is open (first-guess prices)
  CX.DEP = DEP; let depK = 'iron_ore'; CX.depCost = () => (DEP.find(d => d[0] == depK) || [0, 0])[1];
  const depSync = () => { const k = K(), N = k.NODES; for (let i = N.length - 1; i >= 0; i--) if (N[i][3] == 'dep') N.splice(i, 1); (k.G.dep || []).forEach(([x, y, q]) => { if (!N.some(n => n[0] == x && n[1] == y)) N.push([x, y, q, 'dep']); }); };
  CX.depSync = depSync; CX.DEP = DEP;
  const ld32r = CX.loaded; CX.loaded = G => { if (ld32r) ld32r(G); try { depSync(); } catch (e) {} };
  const initDep = () => { const k = K(); if (!k || k.BD.dep) return !!(k && k.BD.dep); k.BD.dep = {n:'Deposit', cost:0, grp:'move', d:'A bought ore deposit: pick which one in the Deposits panel at the top.', node:(x, y) => { const G = K().G; G.dep = G.dep || []; G.dep.push([x, y, depK]); depSync(); K().say(K().IT[depK].n + ' deposit placed', 2); K().save(); }}; return true; };
  if (!initDep()) { const iv = setInterval(() => { if (initDep()) clearInterval(iv); }, 60); }
  CX.openDeps = () => CX.panel('Buy a deposit', 'deps', (c, el) => { const k = K(), G = k.G;
    c.append(el('div', {fontSize:'13px', marginBottom:'8px'}, 'Pick a deposit, then tap an empty tile on your land to place it. A Gatherer on it digs forever. You can remove one again from the list below and get its coins back. You have ' + Math.floor(G.coins).toLocaleString() + ' coins.'));
    const wrap = el('div', {display:'flex', flexWrap:'wrap', gap:'6px'}); DEP.filter(d => !d[2] || !CX.lv || CX.lv.isOpen(d[2])).forEach(([q, cost]) => { const can = G.coins >= cost, bt = el('button', {display:'flex', alignItems:'center', gap:'6px', font:'700 13px "Uncut Sans",system-ui,sans-serif', padding:'6px 10px', borderRadius:'10px', border:'2px solid ' + (can ? '#121313' : '#b8b0a0'), background:can ? '#fff' : '#eee', color:can ? '#121313' : '#888', cursor:'pointer'});
      bt.append(CX.icon(q, 24), el('span', null, k.IT[q].n + ' · ' + cost.toLocaleString())); bt.dataset.dep = q; bt.onclick = () => { if (!can) { k.say('Not enough coins (' + cost.toLocaleString() + ' needed)'); return; } depK = q; k.BD.dep.n = k.IT[q].n + ' deposit'; CX.cardClose && CX.cardClose(); if (CX.panelClose) CX.panelClose(); k.pickTool('dep'); k.say('Tap an empty tile on your land to place the ' + k.IT[q].n.toLowerCase() + ' deposit', 3); }; wrap.append(bt); });
    c.append(wrap); const n = (G.dep || []).length; if (CX.depList) CX.depList(c, el); else if (n) c.append(el('div', {fontSize:'13px', marginTop:'8px'}, 'Deposits you have bought: ' + n + '.')); });
  // 32c CODES (Jonah: "a code in the top bar … 100 research points and 500,000 coins" to get back what the Dec 11 cloud bug took).
  // Codes are stored only as SHA-256 hashes; each works once per save (G.codes).
  const COG_CODES = {'cd6a0b991bc01cf297222e3e592c9f6c1426fef42ef7ccb0e7358a1f268d1aed':{rp:100, coins:500000, n:'the progress a cloud save bug took'}};
  CX.openCode = () => CX.panel('Enter a code', 'code', (c, el) => { const k = K();
    const inp = el('input', {width:'100%', boxSizing:'border-box', font:'700 14px "Uncut Sans",system-ui,sans-serif', padding:'8px 10px', border:'2px solid #121313', borderRadius:'10px', marginBottom:'8px'}); inp.placeholder = 'Type a code'; inp.dataset.code = 'in';
    const msg = el('div', {font:'600 13px "Uncut Sans",system-ui,sans-serif', minHeight:'18px', marginTop:'6px'}, ''); msg.dataset.code = 'msg';
    const go = async () => { try { const G = k.G, hb = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(inp.value).trim().toLowerCase())), hx = [...new Uint8Array(hb)].map(x => x.toString(16).padStart(2, '0')).join(''), R = COG_CODES[hx];
      G.codes = G.codes || {}; if (!R) { msg.textContent = 'That code doesn’t work.'; return; } if (G.codes[hx]) { msg.textContent = 'You already used that code.'; return; }
      G.codes[hx] = 1; G.coins = (G.coins || 0) + R.coins; G.rp = (G.rp || 0) + R.rp; k.save(); msg.textContent = '+' + R.coins.toLocaleString() + ' coins and +' + R.rp + ' research points for ' + R.n + '!'; k.say && k.say('Code used: +' + R.coins.toLocaleString() + ' coins, +' + R.rp + ' research'); } catch (e) { msg.textContent = 'Something went wrong, try again.'; } };
    const btn = el('button', {font:'800 13px "Uncut Sans",system-ui,sans-serif', height:'32px', padding:'0 14px', borderRadius:'10px', border:'2px solid #121313', background:'#D5F367', color:'#121313', cursor:'pointer'}, 'Use code'); btn.dataset.code = 'go'; btn.onclick = go;
    inp.onkeydown = e => { e.stopPropagation(); if (e.key == 'Enter') go(); }; c.append(inp, btn, msg); setTimeout(() => inp.focus(), 30); });
  // the Contracts row is made after this file's hook runs, so wait for it
  const op0 = CX.opened; CX.opened = () => { if (op0) op0(); let n = 0; const tryAdd = () => { if (!addBtn() && n++ < 40) setTimeout(tryAdd, 50); }; tryAdd(); };
  // every machine card: "See recipes" for what it makes
  const more0 = CX.cardMore; CX.cardMore = (b, card) => { if (more0) more0(b, card); const k = K(); if (!k || !b) return;
    if (b.t == 'split') { const sec = k.el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px'}); sec.append(k.el('div', {font:'800 14px "Uncut Sans",system-ui,sans-serif'}, 'Splitter version'));
      [[2, 'Sides (left and right of the arrow)'], [3, 'Front and sides (three ways)']].forEach(([v, t]) => { const on = (b.sv || 2) == v, bt = k.el('button', {display:'block', width:'100%', textAlign:'left', border:'2px solid #121313', background:on ? '#D5F367' : '#fff', borderRadius:'10px', padding:'5px 9px', margin:'3px 0', cursor:'pointer', font:'700 13px "Uncut Sans",system-ui,sans-serif'}, t);
        bt.dataset.sv = v; bt.onclick = () => { if (v == 2) delete b.sv; else b.sv = v; k.save(); CX.card(b); }; sec.append(bt); }); card.append(sec); return; }
    const R = k.BD[b.t] && k.BD[b.t].rec; if (!R) return; const outs = [...new Set(R.flatMap(r => Object.keys(r.out)))];
    const sec = k.el('div', {borderTop:'2px solid #121313', marginTop:'8px', paddingTop:'8px', display:'flex', gap:'4px', flexWrap:'wrap', alignItems:'center'}); sec.append(k.el('span', {font:'800 13px "Uncut Sans",system-ui,sans-serif'}, 'How to make:'));
    outs.forEach(q => { const bt = EL(k.el, 'button', {display:'flex', alignItems:'center', gap:'3px', border:'2px solid #121313', borderRadius:'10px', padding:'2px 7px', background:'#fff', cursor:'pointer', font:'700 12px "Uncut Sans",system-ui,sans-serif'}, [CX.icon(q, 16), k.el('span', null, k.IT[q] ? k.IT[q].n : q)]); bt.dataset.rbm = q; bt.onclick = () => CX.openRecipes(q); sec.append(bt); });
    card.append(sec); };

  // ---------- art ----------
  const art0 = CX.itemArt; CX.itemArt = (q, x, y, s, c) => { const kk = K(), g = kk.g, line = w => { g.strokeStyle = '#121313'; g.lineWidth = w || Math.max(1, s*.16); g.lineJoin = 'round'; };
    const poly = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(x + a*s, y + b*s) : g.moveTo(x + a*s, y + b*s)); g.closePath(); };
    switch (q) {
      case 'clay': g.fillStyle = c; g.beginPath(); g.ellipse(x, y + s*.1, s, s*.65, 0, 0, TAU); g.fill(); line(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x + s*.2, y + s*.3, s*.6, s*.25, 0, 0, TAU); g.fill(); return true;
      case 'pot': poly([[-.7, -.5], [.7, -.5], [.55, .7], [-.55, .7]]); g.fillStyle = c; g.fill(); line(); g.stroke(); g.fillStyle = '#121313'; g.fillRect(x - s*.75, y - s*.62, s*1.5, s*.2); return true;
      case 'vase': g.fillStyle = c; g.beginPath(); g.moveTo(x - s*.25, y - s*.9); g.lineTo(x + s*.25, y - s*.9); g.quadraticCurveTo(x + s*.2, y - s*.4, x + s*.65, y + s*.1); g.quadraticCurveTo(x + s*.6, y + s*.85, x, y + s*.85); g.quadraticCurveTo(x - s*.6, y + s*.85, x - s*.65, y + s*.1); g.quadraticCurveTo(x - s*.2, y - s*.4, x - s*.25, y - s*.9); g.closePath(); g.fill(); line(); g.stroke();
        g.strokeStyle = '#F9BF01'; g.lineWidth = Math.max(1, s*.14); g.beginPath(); g.moveTo(x - s*.55, y + s*.2); g.lineTo(x + s*.55, y + s*.2); g.stroke(); return true;
      case 'tile': poly([[-.9, -.2], [.9, -.2], [.9, .4], [-.9, .4]]); g.fillStyle = c; g.fill(); line(); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.beginPath(); for (const a of [-.3, .3]) { g.moveTo(x + a*s, y - s*.2); g.lineTo(x + a*s, y + s*.4); } g.stroke(); return true;
      case 'beam': poly([[-1, -.25], [1, -.25], [1, .25], [-1, .25]]); g.fillStyle = c; g.fill(); line(); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(x - s*.8, y); g.lineTo(x + s*.8, y); g.stroke(); return true;
      case 'stone_block': poly([[-.8, -.6], [.8, -.6], [.8, .6], [-.8, .6]]); g.fillStyle = c; g.fill(); line(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x - s*.6, y - s*.45, s*.5, s*.2); return true;
      case 'cottage': case 'house': case 'well': case 'clock_tower': {
        if (q == 'well') { g.fillStyle = '#a8a098'; poly([[-.8, 0], [.8, 0], [.8, .8], [-.8, .8]]); g.fill(); line(); g.stroke(); g.fillStyle = '#7a3a2a'; poly([[-.95, -.3], [0, -.95], [.95, -.3]]); g.fill(); g.stroke(); g.strokeStyle = '#121313'; g.beginPath(); g.moveTo(x - s*.7, y - s*.3); g.lineTo(x - s*.7, y); g.moveTo(x + s*.7, y - s*.3); g.lineTo(x + s*.7, y); g.stroke(); return true; }
        if (q == 'clock_tower') { g.fillStyle = c; poly([[-.45, -.6], [.45, -.6], [.45, .9], [-.45, .9]]); g.fill(); line(); g.stroke(); g.fillStyle = '#7a3a2a'; poly([[-.55, -.6], [0, -1.1], [.55, -.6]]); g.fill(); g.stroke(); g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(x, y - s*.25, s*.25, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y - s*.25); g.lineTo(x, y - s*.4); g.moveTo(x, y - s*.25); g.lineTo(x + s*.12, y - s*.25); g.stroke(); return true; }
        const big = q == 'house'; g.fillStyle = c; poly([[-.85, -.15], [.85, -.15], [.85, .85], [-.85, .85]]); g.fill(); line(); g.stroke(); g.fillStyle = big ? '#b84a3a' : '#8a5a32'; poly([[-1, -.1], [0, big ? -1 : -.8], [1, -.1]]); g.fill(); g.stroke();
        g.fillStyle = '#5a3a22'; g.fillRect(x - s*.15, y + s*.35, s*.3, s*.5); g.fillStyle = '#bfe6f2'; g.fillRect(x + s*.35, y + s*.15, s*.3, s*.25); if (big) g.fillRect(x - s*.65, y + s*.15, s*.3, s*.25); return true; } }
    return art0 ? art0(q, x, y, s, c) : false; };
  const mach0 = CX.machArt; CX.machArt = (b, cx, cy, busy, t) => { const kk = K(), g = kk.g, ts = kk.ts;
    if (b.t == 'potter') { kk.circ(cx, cy + ts*.06, ts*.2, '#6a4a2a'); g.fillStyle = '#b0704a'; g.beginPath(); g.ellipse(cx, cy - ts*.02, ts*.12 + (busy ? Math.sin(t*8)*ts*.02 : 0), ts*.14, 0, 0, TAU); g.fill(); g.strokeStyle = '#121313'; g.lineWidth = 2; g.stroke(); return true; }
    if (b.t == 'kiln') { g.fillStyle = '#5a2a1a'; g.beginPath(); g.arc(cx, cy + ts*.12, ts*.24, Math.PI, 0); g.fill(); g.fillStyle = busy ? '#ff9a3c' : '#2a1a14'; g.beginPath(); g.arc(cx, cy + ts*.12, ts*.1, Math.PI, 0); g.fill(); return true; }
    if (b.t == 'sawmill') { kk.gearShape(cx, cy, ts*.16, '#c8ccd4', busy ? t*10 : 0); g.fillStyle = '#8a5a32'; g.fillRect(cx - ts*.28, cy + ts*.12, ts*.56, ts*.1); return true; }
    if (b.t == 'cutter') { g.fillStyle = '#a8a098'; g.fillRect(cx - ts*.2, cy - ts*.05, ts*.4, ts*.25); g.strokeStyle = '#121313'; g.lineWidth = 2; g.strokeRect(cx - ts*.2, cy - ts*.05, ts*.4, ts*.25); g.fillStyle = '#d8dce8'; g.fillRect(cx - ts*.03, cy - ts*.28 + (busy ? Math.abs(Math.sin(t*6))*ts*.1 : 0), ts*.06, ts*.2); return true; }
    if (b.t == 'yard') { g.fillStyle = '#e8c88a'; g.fillRect(cx - ts*.22, cy - ts*.02, ts*.44, ts*.24); g.fillStyle = '#b84a3a'; g.beginPath(); g.moveTo(cx - ts*.27, cy); g.lineTo(cx, cy - ts*.24); g.lineTo(cx + ts*.27, cy); g.closePath(); g.fill(); if (busy) { g.fillStyle = '#F9BF01'; g.fillRect(cx + ts*.1, cy - ts*.3 + Math.sin(t*5)*ts*.03, ts*.05, ts*.14); } return true; }
    return mach0 ? mach0(b, cx, cy, busy, t) : false; };
  init(); const ld = CX.loaded; CX.loaded = G => { init(); if (ld) ld(G); };
})();
