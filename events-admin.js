// EVENTS-ADMIN (27i): Menu > ADMIN > Events, owner only. Loaded when first opened (the host's openEvents). Tabs: Locks, Spotlight, Chaos (27j).
// Stage 2 (not built): Chaos, Races, Run sheet. Data shape and the player side are in events-core.js.
//   WLEvents.open(api)   api = {games:[{id, title}], toast(text), owner() -> bool}
// Every change is ONE write of config/control {ev, blocks} (WLCloud.setEv). Parts (blocks.p) are only touched by STOP EVERYTHING (30s: it reopens them too).
// The owner's typed lock messages and spotlight title ARE sent (on purpose: that is the feature). Nothing else typed is kept.
(function () { const A = window.Arcade = window.Arcade || {games:{}}; let ov = null, api = null, tab = 'locks', q = '', tick = {}, timer = 0;
  const el = (t, a, ...k) => { const e = document.createElement(t); Object.entries(a || {}).forEach(([n, v]) => { if (n == 'cls') e.className = v; else if (n == 'style') Object.assign(e.style, v); else if (n.slice(0, 2) == 'on') e[n] = v; else if (v != null && v !== false) e.setAttribute(n, v); }); k.flat().forEach(c => c != null && e.append(c)); return e; };
  const css = () => { if (document.getElementById('wlev-css')) return; const s = el('style', {id:'wlev-css'});
    s.textContent = '.wlev{position:fixed;inset:0;z-index:99970;background:rgba(18,19,19,.86);display:flex;justify-content:center;padding:10px;font-family:"Uncut Sans","Inter",system-ui,sans-serif}' +
      '.wlev-card{background:#EDE9D8;color:#121313;border:3px solid #121313;border-radius:16px;width:100%;max-width:860px;display:flex;flex-direction:column;overflow:hidden}' +
      '.wlev-head{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;background:#121313;color:#EDE9D8}.wlev-head b{font-size:16px;letter-spacing:.08em;margin-right:auto}' +
      '.wlev-body{padding:12px;overflow:auto;flex:1}.wlev-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#fff;border:2px solid #121313;border-radius:10px;padding:6px 8px;margin-bottom:6px}' +
      '.wlev-row.l{background:#fff3c4}.wlev-row.h{background:#e3ddc8}.wlev-n{font-weight:800;flex:1 1 150px;min-width:120px}.wlev-s{font-size:12px;color:#3b3b3b}' +
      '.wlev button,.wlev select,.wlev input{font-family:inherit;font-size:14px;min-height:44px;border:2px solid #121313;border-radius:10px;padding:4px 10px;background:#fff;color:#121313}' +
      '.wlev button{font-weight:800;cursor:pointer}.wlev button.on{background:#015640;color:#fff}.wlev button.red{background:#FF4539;color:#fff}.wlev button.gold{background:#F9BF01}' +
      '.wlev input[type=checkbox]{min-height:0;width:24px;height:24px}.wlev input.m{flex:2 1 200px;min-width:140px}.wlev-sec{font-weight:800;font-size:12px;letter-spacing:.12em;margin:12px 0 6px}' +
      '.wlev-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}';
    document.head.appendChild(s); };
  const all = () => [...api.games, {id:'sugar', title:'Sugar Siege'}, {id:'wilds', title:'The Wilds'}, {id:'cog', title:'Cog Hollow'}, {id:'liz', title:'Dogmageddon'}, {id:'arc', title:'Arcfall Kingdom'}, {id:'consume', title:'The Consume Game'}, {id:'geo', title:'GeoFrenz'}, {id:'ember', title:'The Last Ember'}, {id:'monty', title:"Monty's Mountains"}];   /* 32m: every game can be locked */
  const clock = ms => { const d = new Date(ms); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  // "10:30" typed in a time box = the next time the clock shows 10:30 (today, or tomorrow if that has passed)
  const atTime = v => { const m = /^(\d{1,2}):(\d{2})$/.exec(v || ''); if (!m) return 0; const d = new Date(); d.setHours(+m[1], +m[2], 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); return d.getTime(); };
  // drop entries whose reopen time has passed, so the lists stay true
  const tidy = (bl, ev) => { Object.keys(ev.until).forEach(id => { if (Date.now() >= ev.until[id]) { bl.g = bl.g.filter(x => x != id); ev.h = ev.h.filter(x => x != id); delete ev.until[id]; } });
    ev.h = ev.h.filter(id => bl.g.includes(id)); Object.keys(ev.until).forEach(id => { if (!bl.g.includes(id)) delete ev.until[id]; }); if (ev.spot && ev.spot.until && Date.now() >= ev.spot.until) ev.spot = null; return [bl, ev]; };
  const cur = () => tidy(A.blocks.all(), A.ev.get());
  const save = async (bl, ev) => { [bl, ev] = tidy(bl, ev); A.blocks.set(bl); A.ev.set(ev); render();
    try { if (!(window.WLCloud && window.WLCloud.setEv)) throw new Error('Not online'); await window.WLCloud.setEv(ev, bl); api.toast('EVENTS SAVED FOR EVERYONE'); return true; }
    catch (e) { api.toast('NOT SAVED ONLINE · ' + String((e && e.message) || e).toUpperCase().slice(0, 60)); return false; } };
  const setMany = groups => { const [bl, ev] = cur(); groups.forEach(([ids, st, until]) => ids.forEach(id => { bl.g = bl.g.filter(x => x != id); ev.h = ev.h.filter(x => x != id); delete ev.until[id];
      if (st != 'o') { bl.g.push(id); if (st == 'h') ev.h.push(id); if (until) ev.until[id] = until; } })); return save(bl, ev); };
  const setState = (ids, st, until) => setMany([[ids, st, until]]);
  const stopAll = () => { const [bl] = cur();   /* the cleared ev also switches chaos-in-games off */ try { window.WLLive && window.WLLive.endAll && window.WLLive.endAll().catch(() => {}); } catch (e) {} tick = {}; return save({g:[], p:[]}, A.ev.norm({})); };   /* 30s (Q172): STOP EVERYTHING also reopens closed parts of the arcade */
  const locks = body => { const [bl, ev] = cur(), G = all(), until = el('input', {type:'time', id:'wlev-until', title:'Reopen at this time (empty = stays closed until you open it)'});
    const mAll = el('input', {cls:'m', id:'wlev-mall', maxlength:'120', placeholder:'One message for every closed game, e.g. Closed for the event, back at 10:30'}); mAll.value = ev.mAll;
    body.append(el('div', {cls:'wlev-sec'}, 'MESSAGE AND REOPEN TIME'), el('div', {cls:'wlev-bar'}, mAll, el('button', {id:'wlev-mall-save', onclick:() => { const [b2, e2] = cur(); e2.mAll = mAll.value.trim(); save(b2, e2); }}, 'Save message'),
      el('span', {cls:'wlev-s'}, 'Reopen at'), until));
    const picked = () => G.filter(g => tick[g.id]).map(g => g.id);
    body.append(el('div', {cls:'wlev-sec'}, 'EVENT BUTTONS (TICK GAMES FIRST)'), el('div', {cls:'wlev-bar'},
      el('button', {id:'wlev-except', cls:'gold', onclick:() => { const keep = picked(); if (!keep.length) return api.toast('TICK THE GAMES THAT STAY OPEN FIRST'); setMany([[G.filter(g => !tick[g.id]).map(g => g.id), 'l', atTime(until.value)], [keep, 'o']]); }}, 'Lock everything except the ticked games'),
      el('button', {id:'wlev-lock', onclick:() => setState(picked(), 'l', atTime(until.value))}, 'Lock ticked'), el('button', {id:'wlev-hide', onclick:() => setState(picked(), 'h', atTime(until.value))}, 'Remove ticked from view'),
      el('button', {id:'wlev-open', onclick:() => setState(picked(), 'o')}, 'Open ticked'), el('button', {id:'wlev-openall', onclick:() => setState(G.map(g => g.id), 'o')}, 'Open every game')),
      el('div', {cls:'wlev-bar'}, el('button', {id:'wlev-lockall', cls:'red', onclick:() => setState(G.map(g => g.id), 'l', atTime(until.value))}, 'LOCK EVERY GAME'), el('span', {cls:'wlev-s'}, 'No ticking needed. Then set the few you want to Open in the list below.')));   /* 28d, Jonah: "I need a lock everything too cause its a pain to select the games I want displayed" */
    const find = el('input', {id:'wlev-q', placeholder:'Find a game', autocomplete:'off'}); find.value = q; find.oninput = () => { q = find.value; list(); };
    const box = el('div'), nL = bl.g.length, nH = ev.h.length;
    body.append(el('div', {cls:'wlev-sec'}, 'GAMES · ' + nL + ' CLOSED (' + nH + ' REMOVED FROM VIEW)'), el('div', {cls:'wlev-bar'}, find), box);
    const list = () => { box.textContent = ''; const qq = q.trim().toLowerCase();
      G.filter(g => !qq || g.title.toLowerCase().includes(qq)).sort((a, b) => a.title.localeCompare(b.title)).forEach(g => { const st = bl.g.includes(g.id) ? (ev.h.includes(g.id) ? 'h' : 'l') : 'o';
        const cb = el('input', {type:'checkbox', 'aria-label':'Tick ' + g.title}); cb.checked = !!tick[g.id]; cb.onchange = () => { tick[g.id] = cb.checked; };
        const sel = el('select', {'aria-label':g.title + ' state'}, [['o', 'Open'], ['l', 'LOCKED'], ['h', 'REMOVED']].map(([v, t]) => el('option', {value:v}, t))); sel.value = st; sel.onchange = () => setState([g.id], sel.value, atTime(until.value));
        const m = el('input', {cls:'m', maxlength:'120', placeholder:'Message for this game only'}); m.value = ev.m[g.id] || ''; m.onchange = () => { const [b2, e2] = cur(); const t = m.value.trim(); if (t) e2.m[g.id] = t; else delete e2.m[g.id]; save(b2, e2); };
        box.append(el('div', {cls:'wlev-row ' + st, 'data-id':g.id}, cb, el('span', {cls:'wlev-n'}, g.title), sel, m, ev.until[g.id] ? el('span', {cls:'wlev-s'}, 'reopens ' + clock(ev.until[g.id])) : null)); }); };
    list(); };
  const spotTab = body => { const [bl, ev] = cur(), G = all().filter(g => !['sugar', 'wilds', 'cog', 'liz', 'arc', 'consume', 'geo', 'ember', 'monty'].includes(g.id)), sp = ev.spot || {ids:[], title:'', until:0, badge:true}; let ids = [...sp.ids];
    const title = el('input', {cls:'m', id:'wlev-stitle', maxlength:'60', placeholder:'Title, e.g. Tonight: Snow Kingdom raid night'}); title.value = sp.title;
    const until = el('input', {type:'time', id:'wlev-suntil'}), badge = el('input', {type:'checkbox', id:'wlev-sbadge'}); badge.checked = sp.badge !== false; const count = el('span', {cls:'wlev-s'});
    const box = el('div'), draw = () => { count.textContent = ids.length + ' of 6 picked' + (sp.until ? ' · ends ' + clock(sp.until) : ''); box.textContent = '';
      G.sort((a, b) => a.title.localeCompare(b.title)).forEach(g => { const on = ids.includes(g.id); box.append(el('button', {cls:on ? 'on' : '', 'data-id':g.id, style:{margin:'0 6px 6px 0'}, onclick:() => { if (on) ids = ids.filter(x => x != g.id); else if (ids.length < 6) ids.push(g.id); else return api.toast('SIX GAMES AT MOST'); draw(); }}, g.title)); }); };
    body.append(el('div', {cls:'wlev-sec'}, 'SPOTLIGHT: A BIG ROW AT THE TOP OF THE HOME SCREEN'), el('div', {cls:'wlev-bar'}, title, el('span', {cls:'wlev-s'}, 'Ends at'), until, el('label', {cls:'wlev-s', style:{display:'flex', gap:'6px', alignItems:'center'}}, badge, 'badge on the game cards')),
      el('div', {cls:'wlev-bar'}, el('button', {id:'wlev-ssave', cls:'gold', onclick:() => { if (!ids.length) return api.toast('PICK AT LEAST ONE GAME'); const [b2, e2] = cur(); e2.spot = {ids, title:title.value.trim(), until:atTime(until.value) || 0, badge:badge.checked}; save(b2, e2); }}, 'Show the spotlight'),
        el('button', {id:'wlev-sclear', onclick:() => { const [b2, e2] = cur(); e2.spot = null; save(b2, e2); }}, 'Clear the spotlight'), count), box); draw(); };
  // CHAOS (27j): one switch. Effects are still started in Admin Abuse (F9); this decides whether they also show over games.
  const chaosTab = body => { const [bl, ev] = cur(), set = on => { const [b2, e2] = cur(); e2.cg = on; save(b2, e2); };
    body.append(el('div', {cls:'wlev-sec'}, 'WHERE CHAOS SHOWS'), el('div', {cls:'wlev-bar'}, el('button', {id:'wlev-cg-off', cls:ev.cg ? '' : 'on', onclick:() => set(false)}, 'The floor only'), el('button', {id:'wlev-cg-on', cls:ev.cg ? 'on' : '', onclick:() => set(true)}, 'The floor + inside games')),
      el('div', {cls:'wlev-s', style:{marginBottom:'10px'}}, 'Inside a game it is only a picture on top: snow, lights, a stampede along the top, a wobbling frame for Gravity Flip. The game, scores and tickets are never changed. Learn mode, the Learn Arcade and the Snow Kingdom get a calm frame and label only. Never in The Wilds.'),
      el('div', {cls:'wlev-bar'}, el('button', {id:'wlev-f9', cls:'gold', onclick:() => { close(); try { window.WLLive.panel(); } catch (e) {} }}, 'Start or stop effects (Admin Abuse)'))); };
  const render = () => { if (!ov) return; const body = ov.querySelector('.wlev-body'), keep = body.scrollTop; body.textContent = ''; ov.querySelectorAll('.wlev-tab').forEach(b => b.classList.toggle('on', b.dataset.t == tab)); (tab == 'locks' ? locks : tab == 'chaos' ? chaosTab : spotTab)(body); body.scrollTop = keep; };
  const esc = e => { if (e.key == 'Escape' && ov) { e.preventDefault(); e.stopPropagation(); close(); } };
  const close = () => { if (!ov) return; clearInterval(timer); document.removeEventListener('keydown', esc, true); ov.remove(); ov = null; };
  const open = a => { api = a; if (!api.owner()) { api.toast('EVENTS ARE ONLY FOR THE OWNER ACCOUNT'); return; } if (ov) return; css();
    const T = (k, t) => el('button', {cls:'wlev-tab', 'data-t':k, onclick:() => { tab = k; render(); }}, t);
    ov = el('div', {cls:'wlev', role:'dialog', 'aria-label':'Events'}, el('div', {cls:'wlev-card'}, el('div', {cls:'wlev-head'}, el('b', {}, '◆ EVENTS'), T('locks', 'Locks'), T('spot', 'Spotlight'), T('chaos', 'Chaos'),
      el('button', {cls:'red', id:'wlev-stop', title:'Opens every game, clears messages and the spotlight, ends Admin Abuse events', onclick:() => stopAll()}, 'STOP EVERYTHING'), el('button', {id:'wlev-x', onclick:close}, 'Close')), el('div', {cls:'wlev-body'})));
    ov.addEventListener('keydown', e => { e.stopPropagation(); if (e.key == 'Escape') { e.preventDefault(); close(); } }); ov.addEventListener('keyup', e => e.stopPropagation());
    document.body.appendChild(ov); document.addEventListener('keydown', esc, true); render(); try { ov.querySelector('#wlev-x').focus(); } catch (e) {}
    // while the pane is open the owner's browser does the real clean-up when a reopen time passes
    timer = setInterval(() => { const g = A.blocks.all().g, e = A.ev.get(); if (Object.keys(e.until).some(id => Date.now() >= e.until[id] && g.includes(id)) || (e.spot && e.spot.until && Date.now() >= e.spot.until)) { const [b2, e2] = cur(); save(b2, e2); } }, 10000); };
  window.WLEvents = {open, close, stopAll, _dbg:{setState, cur, atTime}};
})();
