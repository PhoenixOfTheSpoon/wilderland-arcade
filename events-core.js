// EVENTS-CORE (27i): what every player needs for the owner's Events pane (events-admin.js). Stage 1: locks with a message, hidden games,
// an auto-reopen time, the spotlight row, and "save, count down, then to the floor" for a player inside a game that gets locked.
// DATA: config/control.evj = the object below as JSON text (27x; before that a map field `ev`) (owner-only write, world-readable, next to blocks; old clients ignore it):
//   ev = {m:{gameId: message}, mAll: message, h:[hidden ids], until:{gameId: ms}, spot:{ids:[...], title, until, badge}, cg: chaos shows inside games (27j)}
// A locked or hidden game is ALSO in blocks.g, so old clients still block it. Mirrored in localStorage 'wl-ev' so a reload applies it at once.
//   A.ev.get() / set(ev)            the current data / apply new data locally
//   A.ev.hidden(id) / locked(id)    hidden from view / blocked (a passed auto-reopen time means open again)
//   A.ev.msg(id)                    the owner's message for a game ('' = none)
//   A.ev.spot()                     {ids, title, badge} or null (null when empty or past its end time)
//   A.evMsg(key)                    used by the host's blockToast: the message for the game that was just refused
//   A.evKick(id, done)              the countdown card; calls done() when it ends (the host saves before calling this)
(function () { const A = window.Arcade = window.Arcade || {games:{}};
  const S = v => typeof v == 'string' ? v.slice(0, 140) : '', L = x => Array.isArray(x) ? x.filter(y => typeof y == 'string').slice(0, 400) : [];
  const norm = v => { v = v && typeof v == 'object' ? v : {}; const m = {}, u = {}, sp = v.spot && typeof v.spot == 'object' ? v.spot : null;
    Object.keys(v.m && typeof v.m == 'object' ? v.m : {}).slice(0, 400).forEach(k => { const t = S(v.m[k]); if (t) m[k] = t; });
    Object.keys(v.until && typeof v.until == 'object' ? v.until : {}).slice(0, 400).forEach(k => { const t = +v.until[k]; if (t > 0) u[k] = t; });
    return {m, mAll:S(v.mAll), h:L(v.h), until:u, cg:!!v.cg, spot:sp && L(sp.ids).length ? {ids:L(sp.ids).slice(0, 6), title:S(sp.title).slice(0, 60), until:+sp.until > 0 ? +sp.until : 0, badge:!!sp.badge} : null}; };
  const read = () => { try { const j = localStorage.getItem('wl-evj'); if (j) return JSON.parse(j); } catch (e) {} try { return JSON.parse(localStorage.getItem('wl-ev') || 'null'); } catch (e) { return null; } };   // wl-evj = the cloud's copy (written by firebase-sync.js); wl-ev = this file's own copy
  let EV = norm(read()), last = '';
  const ping = () => { try { window.dispatchEvent(new CustomEvent('wl-blocks', {detail:A.blocks ? A.blocks.all() : {g:[], p:[]}})); } catch (e) {} };
  const set = v => { const n = norm(v); if (JSON.stringify(n) == JSON.stringify(EV)) return; EV = n; try { localStorage.setItem('wl-ev', JSON.stringify(EV)); } catch (e) {} ping(); };
  // 27x: the pane saves the data as one text field, evj (see WLCloud.setEv for why). The old map field `ev` (27i to 27w) is only read when there is no evj.
  window.addEventListener('wl-ctrl', e => { const d = (e && e.detail) || {}; let v = d.ev; if (typeof d.evj == 'string') { try { v = JSON.parse(d.evj); } catch (x) {} } set(v); });
  const open2 = id => !!(EV.until[id] && Date.now() >= EV.until[id]);   // its auto-reopen time has passed
  // blocks.js keeps the lists; here a passed reopen time counts as open, and the last refused game is remembered for the message
  const B = A.blocks, g0 = B ? B.game : () => false, locked = id => !!(g0(id) && !open2(id)), hidden = id => EV.h.includes(id) && locked(id);
  if (B && !B._ev) { B.game = id => { const b = locked(id); if (b) last = id; return b; }; B._ev = 1; }
  const msg = id => EV.m[id] || EV.mAll || '';
  const spot = () => { const s = EV.spot; if (!s || (s.until && Date.now() >= s.until)) return null; const ids = s.ids.filter(id => !locked(id)); return ids.length ? {ids, title:s.title, badge:s.badge} : null; };
  A.ev = {get:() => JSON.parse(JSON.stringify(EV)), set, norm, locked, hidden, msg, spot};
  A.evMsg = k => { if (k != 'game') return ''; const m = msg(last); return m ? m.toUpperCase() : ''; };
  A.evMsgRaw = k => k != 'game' ? '' : (msg(last) || '');   // 30s: the owner's message as typed, for the big closed card
  // a reopen time or the spotlight's end passing must redraw the home screen (and nothing else)
  let sig = ''; setInterval(() => { const n = Object.keys(EV.until).filter(open2).join() + '|' + (EV.spot && EV.spot.until && Date.now() >= EV.spot.until ? 1 : 0); if (n != sig) { sig = n; ping(); } }, 5000);
  const css = () => { if (document.getElementById('wl-ev-css')) return; const s = document.createElement('style'); s.id = 'wl-ev-css';
    s.textContent = '.wl-spot{border:3px solid #F9BF01;border-radius:16px;padding:10px 10px 6px;background:#1c1d1d;animation:wlSpot 2.6s ease-in-out infinite}' +
      '.wl-spot button{width:150px!important}.wl-spot img{width:56px!important;height:56px!important}' +
      '@keyframes wlSpot{0%,100%{box-shadow:0 0 0 0 rgba(249,191,1,0)}50%{box-shadow:0 0 0 5px rgba(249,191,1,.28)}}' +
      '@media (prefers-reduced-motion:reduce){.wl-spot{animation:none}} .wl-lowfx .wl-spot{animation:none}' +
      '.wl-evk{position:fixed;inset:0;z-index:99990;background:rgba(18,19,19,.82);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Uncut Sans","Inter",system-ui,sans-serif}' +
      '.wl-evk>div{background:#EDE9D8;color:#121313;border:3px solid #121313;border-radius:16px;max-width:420px;width:100%;padding:20px;text-align:center}' +
      '.wl-evk b{display:block;font-size:20px;letter-spacing:.04em;margin-bottom:8px}.wl-evk i{display:block;font-style:normal;font-size:44px;font-weight:800;color:#015640;margin-top:10px}';
    document.head.appendChild(s); };
  if (document.head) css(); else document.addEventListener('DOMContentLoaded', css);
  // The countdown card for a player whose open game was just locked. The host has already saved the game.
  let kick = null;
  A.evKick = (id, done) => { if (kick) return; css(); let n = 5; const m = msg(id), ov = document.createElement('div'); ov.className = 'wl-evk'; ov.setAttribute('role', 'alertdialog');
    const card = document.createElement('div'), h = document.createElement('b'), p = document.createElement('span'), c = document.createElement('i');
    h.textContent = 'THIS GAME IS CLOSING'; p.textContent = (m ? m + (/[.!?]$/.test(m) ? ' ' : '. ') : '') + 'Your game is saved. Back to the arcade floor in'; c.textContent = n;
    card.append(h, p, c); ov.appendChild(card); document.body.appendChild(ov);
    const end = () => { clearInterval(kick); kick = null; ov.remove(); try { done(); } catch (e) {} };
    kick = setInterval(() => { n--; c.textContent = Math.max(0, n); if (n <= 0) end(); else if (!locked(id)) { clearInterval(kick); kick = null; ov.remove(); } }, 1000); };
})();
