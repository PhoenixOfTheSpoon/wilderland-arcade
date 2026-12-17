// Wilderland Arcade · THE DOOR (door.js, build 28x). Jonah, Dec 9: "make an application process to enter the arcade and one to become staff ...
// staff automatically are let in but everyone else who has not applied and been accepted does not get in, and I can open it for events".
// HOW IT WORKS
//   · config/control.gate = {on, all, until} (only the owner writes it). It ships OFF: then nothing here shows and nothing changes for anyone.
//   · While it is ON, the owner and accepted players (members/{uid}) play as always (31k: staff are no longer let in automatically). Everyone else, guests included, sees the closed door,
//     can log in / switch account, and can apply (pick-list answers + one short typed line, at most once every 5 minutes).
//   · "Open to everyone" (all, with an optional end time) lets everyone in for an event. Progress is ALWAYS kept.
//   · While the door keeps an account out, NOTHING is saved for it (the page skips saving; the rules refuse saves, scores and chat),
//     so playing in the moment before the door appears gains nothing. The last known answer is kept on this device, so after a reload
//     the door is there at once (and an accepted player is not stopped while the database answers).
//   · Staff applications: a second form for players (accepted ones, when the door is on). They only reach the owner's inbox; the owner hires by hand.
// Owner panel: Menu > ADMIN > The door. Needs the 28x firestore.rules (the panel says so until they are live).
(function () {
'use strict';
const W = window, KEY = 'wl-door', FONT = "'Uncut Sans','Inter',system-ui,sans-serif", GREEN = '#015640', LIME = '#D5F367', CREAM = '#EDE9D8', GOLD = '#F9BF01', PINK = '#AB2372';
let cache = {}; try { cache = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cache = {}; } cache.m = cache.m || {};
const st = {gate:cache.gate || {}, ctrl:null, uid:null /* null: sign-in not known yet */, member:undefined, app:undefined, sapp:undefined, offs:[], hook:null, ov:null, view:'', authHooked:false};
const Cl = () => W.WLCloud || null, D = () => (W.WLCloud && W.WLCloud.door) || null;
let kept = ''; const keep = () => { const v = JSON.stringify({gate:st.gate, u:st.uid == null ? (cache.u || '') : st.uid, m:cache.m}); if (v == kept) return; kept = v; try { localStorage.setItem(KEY, v); } catch (e) {} };
const openAll = g => !!(g && g.all) && (!(+g.until) || Date.now() < +g.until);
const uidNow = () => st.uid == null ? (cache.u || '') : st.uid;
const ownerAcct = () => { try { return !!(W.WLLive && W.WLLive.isAdmin && W.WLLive.isAdmin()); } catch (e) { return false; } };   // the owner's Google account
const owner = () => { if (ownerAcct()) return true; try { return !!(st.hook && st.hook.st().admin); } catch (e) { return false; } };   // ... or the admin code on this device
const staffList = () => st.ctrl ? (st.ctrl.staff || {}) : null;
// may this account play? Known answers win; while something has not answered yet, the last answer kept on this device counts.
const pass = u => { if (owner()) { if (u) cache.m[u] = 'o'; return true; } if (!u) return false; const S = staffList();
  if (st.member) { cache.m[u] = 'y'; return true; }   /* 31k (Jonah: "make the close arcade close the arcade for staff too"): staff no longer walk past a closed door; only the owner and accepted members do */
  if (st.uid != null && st.member === null && S) { if (cache.m[u] != 'o') delete cache.m[u]; return false; }
  return ['o', 's', 'y'].includes(cache.m[u]); };
// 35p THE DOOR'S SCHEDULE (Jonah Dec 16: "set time zones for when the door is on and off"): on the ticked days, between two times in a chosen time
// zone, the door is ON by itself. The rules check the same window on the server (firestore.rules schOn) with the offsets o1 / cut / o2 that the
// owner's arcade keeps fresh (it re-saves them when a time-zone change such as summer time comes within a day).
const DOW = {Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6, Sun:7};
const tzNow = (tz, t) => { try { const p = {}; new Intl.DateTimeFormat('en-US', {timeZone:tz, hour12:false, weekday:'short', hour:'2-digit', minute:'2-digit'}).formatToParts(new Date(t || Date.now())).forEach(x => p[x.type] = x.value); return {d:DOW[p.weekday] || 1, m:(+p.hour % 24)*60 + (+p.minute)}; } catch (e) { return null; } };
const tzOff = (tz, t) => { try { const d = new Date(t), p = {}; new Intl.DateTimeFormat('en-US', {timeZone:tz, hour12:false, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'}).formatToParts(d).forEach(x => p[x.type] = x.value); return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(d.getTime()/60e3)*60e3)/60e3); } catch (e) { return 0; } };
const tzOffs = tz => { const now = Date.now(), o1 = tzOff(tz, now); let lo = now, hi = now + 400*864e5, o2 = o1; for (let t = now + 36e5; t < hi; t += 36e5*6) { const o = tzOff(tz, t); if (o != o1) { o2 = o; hi = t; break; } lo = t; } if (o2 == o1) return {o1, cut:now + 400*864e5, o2:o1}; while (hi - lo > 60e3) { const mid = Math.floor((lo + hi)/2); if (tzOff(tz, mid) == o1) lo = mid; else hi = mid; } return {o1, cut:hi, o2}; };
const schOn = (g, t) => { const s = g && g.sch; if (!s || !s.tz || !Array.isArray(s.days)) return false; const n = tzNow(s.tz, t); if (!n || !s.days.includes(n.d)) return false; const a = +s.a, b = +s.b; return a <= b ? n.m >= a && n.m < b : n.m >= a || n.m < b; };
const shut = () => { const g = st.gate || {}; if (!(g.on || schOn(g)) || openAll(g)) return false; return !pass(uidNow()); };
// ---------- the closed door ----------
const el = (tag, css, kids) => { const e = document.createElement(tag); if (css) e.style.cssText = css; [].concat(kids || []).forEach(k => { if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k))); }); return e; };
const btn = (txt, css, fn) => { const b = el('button', 'font-family:' + FONT + ';font-weight:800;font-size:14px;border:none;border-radius:999px;padding:10px 18px;cursor:pointer;min-height:42px;' + (css || ''), txt); b.onclick = e => { e.stopPropagation(); fn && fn(); }; return b; };
const ago = ms => { const s = Math.max(0, Math.round((Date.now() - ms) / 1000)); return s < 60 ? 'just now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : s < 86400 ? Math.floor(s / 3600) + ' h ago' : Math.floor(s / 86400) + ' days ago'; };
const hm = ms => { const m = Math.max(1, Math.ceil(ms / 60e3)); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const WAIT = 5 * 60e3;
// pick-list questions. Each answer is a short code (the rules only accept short codes, never typed text).
const QS = {join:[['w', 'Which one are you?',   /* 30w (Q185): "What's your name?" is asked first, as the leaderboard name (never the real name) */ [['s', 'A Wilderland student'], ['f', 'A friend or family of one'], ['o', 'Someone else']]],
    ['h', 'How did you find the arcade?', [['f', 'From a friend'], ['w', 'From Wilderland'], ['o', 'Another way']]],
    ['r', 'The arcade rules: be kind, keep personal things private, no cheating, and the owner has the final say.', [['y', 'I agree']]]],
  staff:[['j', 'What would you like to do?', [['h', 'Help new players'], ['c', 'Keep chat kind'], ['b', 'Both']]],
    ['w', 'When are you usually here?', [['m', 'Mornings'], ['a', 'Afternoons'], ['e', 'Evenings'], ['k', 'Weekends']]],
    ['p', 'Staff are fair to everyone, friends included, and never use their powers to win an argument.', [['y', 'I promise']]]]};
const words = (kind, a) => String(a || '').split(',').map(p => { const [k, v] = p.split(':'); const q = QS[kind].find(x => x[0] == k), o = q && q[2].find(x => x[0] == v); return q && o ? (q[0] == 'r' || q[0] == 'p' ? o[1] : q[1].replace(/\?$/, '') + ': ' + o[1]) : null; }).filter(Boolean);
const textProblem = t => { t = String(t || ''); if (t.length > 80) return 'Keep it to 80 letters.'; try { const f = st.hook && st.hook.filter; if (f) { const r = f(t); if (r.priv) return 'Leave out links, emails, phone numbers and where you live.'; if (r.bad) return 'Please keep it friendly.'; } } catch (e) {} return ''; };
// a form: {kind, onSent}. Returns its element.
const form = (kind, note) => { let check = null; const ans = {}, box = el('div', 'display:flex;flex-direction:column;gap:12px;text-align:left;width:100%');
  const nameNow = () => (st.hook && st.hook.name && st.hook.name()) || '';
  if (kind == 'join') { const nb = el('div', 'display:flex;flex-direction:column;gap:6px'); nb.setAttribute('data-door-name', '1'); const nmsg = el('div', 'font-size:13px;font-weight:700;color:#ffd0c8;min-height:16px');
    const paintName = () => { nb.innerHTML = ''; const n = nameNow(); nb.append(el('div', 'font-size:14px;font-weight:700;color:' + CREAM, "What's your name?"), el('div', 'font-size:12px;color:#cfe3d9', 'Your leaderboard name. Not your real name.'));
      if (n) { nb.append(el('div', 'font-size:18px;font-weight:800;color:' + LIME, n)); check && check(); return; }
      const ni = el('input', 'font-family:' + FONT + ';font-size:15px;padding:10px 12px;border-radius:10px;border:none;width:100%;box-sizing:border-box;'); ni.maxLength = 16; ni.placeholder = 'TrailBlazer_7'; ni.setAttribute('data-door-uname', '1');
      const sv = btn('Save name', 'background:' + LIME + ';color:' + GREEN + ';align-self:flex-start;', async () => { const v = ni.value.replace(/\s/g, ''); if (!v) { nmsg.textContent = 'Type a name first.'; return; } nmsg.textContent = 'Checking...';
        let r = ''; try { r = st.hook && st.hook.saveName ? await st.hook.saveName(v) : 'Names cannot be saved right now.'; } catch (e) { r = 'That name could not be saved. Try again.'; } nmsg.textContent = r || ''; if (!r) paintName(); });
      sv.setAttribute('data-door-uname-save', '1'); nb.append(ni, sv, nmsg); };
    box.append(nb); setTimeout(paintName, 0); }
  QS[kind].forEach(([k, q, opts]) => { const row = el('div', 'display:flex;flex-wrap:wrap;gap:6px'); const paint = () => [...row.children].forEach(b => { const on = ans[k] == b.dataset.v; b.style.background = on ? LIME : 'rgba(255,255,255,.12)'; b.style.color = on ? GREEN : CREAM; });
    opts.forEach(([v, lab]) => { const b = btn(lab, 'font-size:13px;padding:8px 14px;min-height:38px;', () => { ans[k] = v; paint(); check(); }); b.dataset.v = v; b.setAttribute('data-door-a', k + ':' + v); row.append(b); });
    box.append(el('div', 'display:flex;flex-direction:column;gap:6px', [el('div', 'font-size:14px;font-weight:700;color:' + CREAM, q), row])); paint(); });
  const inp = el('input', 'font-family:' + FONT + ';font-size:15px;padding:10px 12px;border-radius:10px;border:none;width:100%;box-sizing:border-box;'); inp.maxLength = 80; inp.placeholder = note; inp.setAttribute('data-door-text', '1');
  const err = el('div', 'font-size:13px;font-weight:700;color:#ffd0c8;min-height:16px'); err.setAttribute('data-door-err', '1');
  const send = btn('Send', 'background:' + GOLD + ';color:#121313;align-self:center;', async () => { const p = textProblem(inp.value); if (p) { err.textContent = p; return; } if (!QS[kind].every(q => ans[q[0]])) { err.textContent = 'Answer every question first.'; return; } if (kind == 'join' && !nameNow()) { err.textContent = 'Save your name first.'; return; }
    send.disabled = true; err.textContent = 'Sending...'; try { const name = (st.hook && st.hook.name && st.hook.name()) || ''; await D().apply(kind, name, QS[kind].map(q => q[0] + ':' + ans[q[0]]).join(','), inp.value.trim()); err.textContent = ''; if (kind == 'staff') { stOpen && stRender(); } else if (!st.app || st.app.st == 'no') { st.app = {st:'wait', at:Date.now()}; update(); } }   /* 31g: the door moves on to "waiting" the moment it is sent (no wait for the database to answer) */
    catch (e) { send.disabled = false; err.textContent = /permission/i.test(String(e && (e.code || e.message))) ? 'That could not be sent. You can send again 5 minutes after your last one.' : 'That could not be sent. Check your connection and try again.'; } });
  send.setAttribute('data-door-send', '1'); check = () => { send.style.opacity = QS[kind].every(q => ans[q[0]]) && (kind != 'join' || nameNow()) ? '1' : '.5'; }; check();
  inp.oninput = () => { err.textContent = textProblem(inp.value); };
  box.append(el('div', 'display:flex;flex-direction:column;gap:6px', [el('div', 'font-size:14px;font-weight:700;color:' + CREAM, kind == 'staff' ? 'Why would you be good at it? (one line, you can leave it empty)' : 'Anything you want to tell the owner? (one line, you can leave it empty)'), inp]), err, send); return box; };
const viewOf = () => { const u = uidNow(); if (!u || !D()) return 'guest'; if (st.uid == null || st.app === undefined) return 'checking'; const a = st.app; if (!a) return 'form';
  if (a.st == 'yes') return 'yes'; if (a.st == 'no') return Date.now() - (a.at || 0) >= WAIT ? 'form' : 'no'; return 'sent'; };
const render = () => { const v = viewOf(), key = v + '|' + uidNow() + '|' + ((st.app && st.app.at) || 0); if (st.ov && st.view == key) { tick(); return; } st.view = key;
  if (!st.ov) { st.ov = el('div', 'position:fixed;inset:0;z-index:2147483400;background:radial-gradient(circle at 50% 30%, #027a5a, #0b2e24 70%);display:flex;align-items:safe center;justify-content:center;overflow-y:auto;padding:18px;box-sizing:border-box;font-family:' + FONT + ';color:' + CREAM); st.ov.className = 'wl-door'; st.ov.setAttribute('role', 'dialog'); }
  const card = el('div', 'width:min(520px,100%);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center'), name = (st.hook && st.hook.name && st.hook.name()) || '';
  card.append(el('div', 'font-size:13px;font-weight:800;letter-spacing:.2em;color:' + LIME, 'WILDERLAND ARCADE'), el('div', 'font-size:30px;font-weight:800;line-height:1.1', 'Members only right now'));
  const sub = t => card.append(el('div', 'font-size:15px;font-weight:500;max-width:440px;line-height:1.4', t)), H = st.hook;
  // 30y (Jonah: "make it really obvious when you're blocked by the door"): a big banner saying you are blocked and why, and a 3-step tracker.
  { const BAN = {guest:['YOU ARE BLOCKED BY THE DOOR', 'Step 1 of 3: log in or make an account', '#E4572E'], checking:['CHECKING THE DOOR...', 'One moment', '#8a93a3'], form:['YOU ARE BLOCKED BY THE DOOR', 'Step 2 of 3: send your application below', '#E4572E'],
      sent:['YOU ARE BLOCKED BY THE DOOR', 'Step 3 of 3: waiting for the owner to let you in', '#F9BF01'], no:['YOU ARE BLOCKED BY THE DOOR', 'Your application was not accepted. You can send a new one soon.', '#E4572E'], yes:['YOU ARE IN', 'The door is open for you', '#00B451']}[v] || ['YOU ARE BLOCKED BY THE DOOR', '', '#E4572E'];
    const ban = el('div', 'width:100%;box-sizing:border-box;border:4px solid #221E1F;border-radius:18px;padding:14px 16px;background:' + BAN[2] + ';color:#221E1F;box-shadow:0 6px 0 #221E1F;display:flex;flex-direction:column;gap:4px;align-items:center', [
      el('div', 'font-size:clamp(20px,5.5vw,28px);font-weight:900;letter-spacing:.04em;line-height:1.1', BAN[0]), el('div', 'font-size:16px;font-weight:700', BAN[1])]);
    ban.setAttribute('data-door-banner', v); if (v == 'sent') ban.animate && ban.animate([{transform:'scale(1)'}, {transform:'scale(1.025)'}, {transform:'scale(1)'}], {duration:1600, iterations:Infinity});
    const at = {guest:0, checking:0, form:1, no:1, sent:2, yes:3}[v] || 0, steps = el('div', 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;width:100%');
    ['Log in', 'Apply', 'Accepted'].forEach((t, i) => { const done = i < at, now = i == at; steps.append(el('div', 'display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-weight:800;font-size:14px;border:2px solid ' + (now ? LIME : 'rgba(237,233,216,.35)') + ';background:' + (done ? LIME : now ? 'rgba(213,243,103,.15)' : 'transparent') + ';color:' + (done ? GREEN : CREAM),
      [el('span', 'display:inline-flex;width:20px;height:20px;border-radius:50%;align-items:center;justify-content:center;font-size:12px;background:' + (done ? GREEN : 'rgba(237,233,216,.2)') + ';color:' + (done ? LIME : CREAM), done ? '\u2713' : String(i + 1)), t])); });
    steps.setAttribute('data-door-steps', String(at)); card.append(ban, steps);
    if (st.sapp && st.sapp.st != 'yes' && st.sapp.st != 'no' && v != 'yes') { const sn = el('div', 'font-size:14px;font-weight:700;background:rgba(249,191,1,.18);border:2px solid #F9BF01;border-radius:12px;padding:8px 12px', 'Your staff application is waiting too. The owner reads it, but first the door has to let you in.'); sn.setAttribute('data-door-staffnote', '1'); card.append(sn); } }
  if (v == 'guest') { sub('The arcade is open to accepted players. Log in or make an account, then send a short application. Your saved progress is safe.');
    card.append(el('div', 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center', [btn('Log in', 'background:' + LIME + ';color:' + GREEN, () => { H && H.openAuth('login'); setTimeout(update, 30); }), btn('Make an account', 'background:transparent;color:' + CREAM + ';border:1.5px solid rgba(237,233,216,.5)', () => { H && H.openAuth('signup'); setTimeout(update, 30); })])); }
  else if (v == 'checking') sub('Checking your account...');
  else if (v == 'form') { sub(st.app && st.app.st == 'no' ? 'Your last application was not accepted. You can send a new one.' : 'Send a short application. The owner reads every one.'); card.append(form('join', 'For example: I love the fishing game')); }
  else if (v == 'sent') { sub('Your application is in. The owner reads every one; you get in as soon as it is accepted. This page opens by itself.'); card.append(el('div', 'font-size:13px;color:#cfe3d9', 'Sent ' + ago(st.app.at))); }
  else if (v == 'no') { sub('Your application was not accepted this time.'); const c = el('div', 'font-size:14px;font-weight:700;color:' + LIME); c.setAttribute('data-door-count', '1'); card.append(c); }
  else if (v == 'yes') sub('You are in. Opening the arcade...');
  // 31g (Jonah: "make it so you can suggest while blocked by the door"): an idea box right on the door
  if (v != 'yes' && H && H.suggest) { const sb = el('div', 'width:100%;display:flex;flex-direction:column;gap:6px;align-items:center;margin-top:6px'); sb.setAttribute('data-door-sug', '1');
    const open = btn('Send the owner an idea', 'background:transparent;color:' + CREAM + ';border:1.5px solid rgba(237,233,216,.5);font-size:13px', () => { open.remove();
      const ta = el('textarea', 'font-family:' + FONT + ';font-size:15px;padding:10px 12px;border-radius:10px;border:none;width:100%;box-sizing:border-box;min-height:70px;resize:vertical'); ta.maxLength = 800; ta.placeholder = 'Your idea for the arcade'; ta.setAttribute('data-door-sug-text', '1');
      const m = el('div', 'font-size:13px;font-weight:700;color:#ffd0c8;min-height:16px'); const go = btn('Send idea', 'background:' + LIME + ';color:' + GREEN, async () => { const t = ta.value.trim(); if (t.length < 4) { m.textContent = 'Write a little more about your idea first.'; return; } const r = textProblem(t.slice(0, 80)); if (r && !/80 letters/.test(r)) { m.textContent = r; return; }
        go.disabled = true; m.style.color = CREAM; m.textContent = 'Sending...'; let e = ''; try { e = await H.suggest(t); } catch (x) { e = 'That could not be sent. Try again in a moment.'; }
        if (e) { go.disabled = false; m.style.color = '#ffd0c8'; m.textContent = e; } else { sb.innerHTML = ''; sb.append(el('div', 'font-size:14px;font-weight:800;color:' + LIME, 'Thanks! The owner reads every idea.')); } });
      go.setAttribute('data-door-sug-send', '1'); sb.append(ta, m, go); setTimeout(() => ta.focus(), 30); }); open.setAttribute('data-door-sug-open', '1'); sb.append(open); card.append(sb); }
  card.append(el('div', 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;margin-top:8px', [uidNow() && H ? el('span', 'font-size:12px;color:#cfe3d9', 'Signed in' + (name ? ' as ' + name : '')) : null,
    uidNow() && H ? btn('Use another account', 'background:transparent;color:' + CREAM + ';border:1.5px solid rgba(237,233,216,.35);font-size:12px;padding:7px 14px;min-height:36px', () => { H.logout(); setTimeout(() => H.openAuth('login'), 300); }) : null]));
  st.ov.innerHTML = ''; st.ov.append(card); tick(); };
const tick = () => { const c = st.ov && st.ov.querySelector('[data-door-count]'); if (c && st.app) c.textContent = 'You can apply again in ' + mmss(WAIT - (Date.now() - (st.app.at || 0))); };
const hidden = () => { try { const H = st.hook; if (!H) return false; const s = H.st(); return !!(s.authOpen || s.codeOpen) || !!(H.down && H.down()); } catch (e) { return false; } };
let was = false;
const update = () => { const d = D(); try { if (!st.ctrl && d && d.known && d.known()) { st.ctrl = {staff:Cl().staff ? Cl().staff() : {}, gate:d.gate()}; st.gate = st.ctrl.gate || {}; } } catch (e) {}   // the control record may have arrived before this file loaded
  const s = shut(); if (s && !was) { try { st.hook && st.hook.closeGames(); } catch (e) {} } was = s; keep();
  if (s && !hidden()) { render(); if (!st.ov.isConnected) document.body.appendChild(st.ov); } else if (st.ov && st.ov.isConnected) st.ov.remove(); };
// while the door is showing, keys do nothing behind it (only typing in its own box)
window.addEventListener('keydown', e => { if (st.ov && st.ov.isConnected && !st.ov.contains(e.target)) { e.stopImmediatePropagation(); if (e.key != 'Tab') e.preventDefault(); } }, true);
// ---------- the cloud ----------
const watch = uid => { st.offs.forEach(f => { try { f(); } catch (e) {} }); st.offs = []; st.member = undefined; st.app = undefined; st.sapp = undefined; const d = D(); if (!uid || !d) return;
  try { st.offs.push(d.member(uid, m => { st.member = m; update(); })); } catch (e) {}
  try { st.offs.push(d.myApp('join', uid, a => { st.app = a; update(); })); } catch (e) {}
  try { st.offs.push(d.myApp('staff', uid, a => { st.sapp = a; if (stOpen) stRender(); })); } catch (e) {} };
const hookCloud = () => { const C = Cl(); if (!C || !C.onAuth || !C.door || st.authHooked) return !!st.authHooked; st.authHooked = true;
  try { const g = C.door.gate(); if (g && Object.keys(g).length) st.gate = g; } catch (e) {}
  C.onAuth(u => { const uid = u ? u.uid : ''; const changed = uid !== st.uid; st.uid = uid; if (changed) watch(uid); update(); }); return true; };
window.addEventListener('wl-ctrl', e => { const d = (e && e.detail) || {}; st.ctrl = d; st.gate = d.gate || {}; update(); if (adOpen) adRender(); });
if (!hookCloud()) { let n = 0; const iv = setInterval(() => { if (hookCloud() || ++n > 240) clearInterval(iv); }, 250); }
setInterval(update, 1000);
// ---------- the player's staff application (Menu > ADMIN > Apply to be staff) ----------
let stOpen = null;
const panel = (title, onClose) => { const ov = el('div', 'position:fixed;inset:0;z-index:2147483500;background:rgba(11,46,36,.88);display:flex;align-items:safe center;justify-content:center;overflow-y:auto;padding:14px;box-sizing:border-box;font-family:' + FONT);
  const card = el('div', 'background:' + GREEN + ';color:' + CREAM + ';border-radius:18px;padding:18px;width:min(640px,100%);box-sizing:border-box;display:flex;flex-direction:column;gap:12px'), body = el('div', 'display:flex;flex-direction:column;gap:12px');
  const close = () => { ov.remove(); document.removeEventListener('keydown', kd, true); onClose(); }, kd = e => { if (e.key == 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
  card.append(el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px', [el('div', 'font-size:20px;font-weight:800', title), btn('Close', 'background:' + CREAM + ';color:' + GREEN + ';font-size:13px;padding:7px 14px;min-height:36px', close)]), body);
  ov.onclick = e => { if (e.target === ov) close(); }; ov.append(card); document.body.appendChild(ov); document.addEventListener('keydown', kd, true); return {ov, body, close}; };
const stRender = () => { if (!stOpen) return; const b = stOpen.body, a = st.sapp; b.innerHTML = '';
  if (!uidNow()) { b.append(el('div', '', 'Log in first.')); return; }
  if (a && a.st == 'wait' && Date.now() - a.at < WAIT) { b.append(el('div', 'font-size:15px', 'Your staff application is in (sent ' + ago(a.at) + '). The owner reads every one and decides; there is nothing else to do.')); return; }
  if (a && a.st == 'wait') b.append(el('div', 'font-size:14px;color:#cfe3d9', 'Your application from ' + ago(a.at) + ' is with the owner. Sending a new one replaces it.'));
  if (a && a.st == 'yes') b.append(el('div', 'font-size:14px;color:' + LIME, 'The owner has read your application. Only the owner hires, and tells you.'));
  if (a && a.st == 'no') b.append(el('div', 'font-size:14px;color:#cfe3d9', 'Not this time. You can send a new one.'));
  b.append(el('div', 'font-size:14px;line-height:1.4', 'Staff help other players and keep chat kind. The owner reads every application and decides; nobody becomes staff by themselves.'), form('staff', 'For example: I am patient and I know every game')); };
const openStaffApp = () => { if (stOpen) return; stOpen = panel('Apply to be staff', () => { stOpen = null; }); stRender(); };
// ---------- the owner's panel (Menu > ADMIN > The door) ----------
let adOpen = null, tab = 'wait', rows = {join:null, staff:null}, mem = null, rulesOk = null, arm = '', msg = '', offA = [];
const setMsg = t => { msg = t; adRender(); };
const act = async (label, fn) => { try { await fn(); setMsg(label); } catch (e) { setMsg('That did not work: ' + String((e && (e.code || e.message)) || e).slice(0, 80)); } };
const TZS = ['America/Denver', 'America/Los_Angeles', 'America/Phoenix', 'America/Chicago', 'America/New_York', 'America/Anchorage', 'Pacific/Honolulu', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Australia/Sydney', 'UTC'];
const hhmm = m => String(Math.floor(m/60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
let schDraft = null;
const schPanel = (b, g, d, can) => { const s = g.sch || null; if (!schDraft) schDraft = s ? {tz:s.tz, a:+s.a, b:+s.b, days:s.days.slice()} : {tz:(Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Denver'), a:8*60, b:15*60, days:[1, 2, 3, 4, 5]};
  const box = el('div', 'display:flex;flex-direction:column;gap:8px;background:rgba(255,255,255,.08);border-radius:12px;padding:10px 12px'); box.setAttribute('data-door-sched', s ? 'on' : 'off');
  box.append(el('div', 'font-size:14px;line-height:1.35', s ? [el('b', 'color:' + GOLD, 'Schedule: '), 'closed ' + hhmm(+s.a) + ' to ' + hhmm(+s.b) + ' (' + s.tz.replace(/_/g, ' ') + ') on ' + ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].filter((x, i) => s.days.includes(i)).join(', ') + (schOn(g) ? '. Closed by the schedule right now.' : '. Open right now.')] : [el('b', 'color:' + LIME, 'No schedule. '), 'Set times when the door closes by itself.']));
  const row = el('div', 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px');
  const tm = (v, k) => { const i = el('input', 'font:700 14px ' + FONT + ';padding:6px;border-radius:8px;border:none'); i.type = 'time'; i.value = hhmm(v); i.setAttribute('data-door-sch', k); i.onchange = () => { const [h, m] = i.value.split(':').map(Number); if (h >= 0) schDraft[k] = h*60 + (m || 0); }; return i; };
  const tzs = el('select', 'font:700 13px ' + FONT + ';padding:6px;border-radius:8px'); tzs.setAttribute('data-door-sch', 'tz'); [...new Set([schDraft.tz, ...TZS])].forEach(z => { const o = el('option', '', z.replace(/_/g, ' ')); o.value = z; if (z == schDraft.tz) o.selected = true; tzs.append(o); }); tzs.onchange = () => { schDraft.tz = tzs.value; };
  row.append('Closed from', tm(schDraft.a, 'a'), 'to', tm(schDraft.b, 'b'), 'time zone', tzs); box.append(row);
  const dr = el('div', 'display:flex;flex-wrap:wrap;gap:6px'); ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((n, i) => { const on2 = schDraft.days.includes(i + 1), t = btn(n, 'font-size:13px;padding:6px 11px;min-height:34px;background:' + (on2 ? LIME : 'rgba(255,255,255,.12)') + ';color:' + (on2 ? GREEN : CREAM), () => { const k = i + 1; schDraft.days = on2 ? schDraft.days.filter(x => x != k) : schDraft.days.concat(k).sort(); adRender(); }); t.setAttribute('data-door-day', String(i + 1)); dr.append(t); }); box.append(dr);
  const br = el('div', 'display:flex;flex-wrap:wrap;gap:8px'); const sv = btn(s ? 'Save the schedule' : 'Turn the schedule on', 'background:' + GOLD + ';color:#121313;font-size:13px;opacity:' + (can ? 1 : .45), () => { if (!can) return; if (!schDraft.days.length) { setMsg('Tick at least one day.'); return; } if (schDraft.a == schDraft.b) { setMsg('Pick two different times.'); return; } const o = tzOffs(schDraft.tz); act('Schedule saved.', () => d.setSched({tz:schDraft.tz, a:schDraft.a, b:schDraft.b, days:schDraft.days.slice(), o1:o.o1, cut:o.cut, o2:o.o2})); }); sv.setAttribute('data-door-sch-save', '1'); br.append(sv);
  if (s) { const off = btn('Remove the schedule', 'background:rgba(255,255,255,.12);color:' + CREAM + ';font-size:13px', () => act('Schedule removed.', () => d.setSched(null))); off.setAttribute('data-door-sch-off', '1'); br.append(off); }
  box.append(br); b.append(box); };
// keep the server's time-zone offsets fresh (the owner's arcade re-saves them within a day of a change, such as the start or end of summer time)
const schFresh = () => { try { const g = st.gate || {}, s = g.sch, d = D(); if (!s || !d || !d.setSched || !ownerAcct()) return; if (Date.now() < (+s.cut || 0) - 864e5) return; const o = tzOffs(s.tz); if (o.o1 == s.o1 && o.cut == s.cut) return; d.setSched({...s, o1:o.o1, cut:o.cut, o2:o.o2}).catch(() => {}); } catch (e) {} };
setInterval(schFresh, 30*60e3); setTimeout(schFresh, 15e3);
const adRender = () => { if (!adOpen) return; const b = adOpen.body, d = D(), g = st.gate || {}, on = !!g.on, all = openAll(g); b.innerHTML = '';
  if (rulesOk === false) b.append(el('div', 'background:#7a2a1a;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.4', 'The new database rules are not live yet. Paste firestore.rules into Firebase > Firestore > Rules and press Publish. Until then the door cannot be switched on (accepted players could not be told apart).'));
  else if (rulesOk == null) b.append(el('div', 'font-size:13px;color:#cfe3d9', 'Checking the database rules...'));
  const sw = el('div', 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:rgba(255,255,255,.08);border-radius:12px;padding:10px 12px');
  sw.append(el('div', 'flex:1 1 220px;font-size:14px;line-height:1.35', on ? [el('b', 'color:' + GOLD, 'The door is ON. '), 'Only you and accepted players get in. Staff too must be accepted.'] : [el('b', 'color:' + LIME, 'The door is OFF. '), 'Everyone plays, as always.']));
  const can = rulesOk === true;
  if (!on) { const t = btn(arm == 'on' ? 'YES · CLOSE THE DOOR' : 'Turn the door on', 'background:' + (arm == 'on' ? '#c0392b;color:#fff' : GOLD + ';color:#121313') + ';opacity:' + (can ? 1 : .45), () => { if (!can) return; if (arm != 'on') { arm = 'on'; setMsg('Everyone who is not accepted, and not staff, will see the closed door. Accepted now: ' + (mem ? mem.length : '?') + '. Tap again to close it.'); return; } arm = ''; act('The door is on.', () => d.setGate({on:true, all:false, until:0})); }); t.setAttribute('data-door-on', '1'); sw.append(t); }
  else { const t = btn('Turn the door off', 'background:' + LIME + ';color:' + GREEN, () => act('The door is off. Everyone can play.', () => d.setGate({on:false, all:false, until:0}))); t.setAttribute('data-door-off', '1'); sw.append(t); }
  b.append(sw); schPanel(b, g, d, can);
  if (on || schOn(g)) { const ev = el('div', 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:rgba(255,255,255,.08);border-radius:12px;padding:10px 12px');
    ev.append(el('div', 'flex:1 1 220px;font-size:14px', all ? [el('b', 'color:' + LIME, 'Open to everyone '), (+g.until ? 'for ' + hm(+g.until - Date.now()) + ' more' : 'until you close it')] : 'For an event: let everyone in for a while.'));
    if (all) { const c = btn('Close it again', 'background:' + GOLD + ';color:#121313;font-size:13px', () => act('Members only again.', () => d.setGate({on:true, all:false, until:0}))); c.setAttribute('data-door-close', '1'); ev.append(c); }
    else [[60, '1 hour'], [120, '2 hours'], [240, '4 hours'], [0, 'Until I close it']].forEach(([m, lab]) => { const o = btn(lab, 'background:' + LIME + ';color:' + GREEN + ';font-size:13px;padding:8px 12px', () => act('Open to everyone' + (m ? ' for ' + lab : '') + '.', () => d.setGate({on:true, all:true, until:m ? Date.now() + m * 60e3 : 0}))); o.setAttribute('data-door-open', String(m)); ev.append(o); });
    b.append(ev); }
  const J = rows.join || [], S = rows.staff || [], waitN = J.filter(r => r.st == 'wait').length, sN = S.filter(r => r.st == 'wait').length;
  const tabs = el('div', 'display:flex;gap:6px;flex-wrap:wrap'); [['wait', 'Waiting (' + waitN + ')'], ['done', 'Decided'], ['mem', 'Accepted (' + (mem ? mem.length : '?') + ')'], ['staff', 'Staff applications (' + sN + ')']].forEach(([k, lab]) => { const t = btn(lab, 'font-size:13px;padding:7px 12px;min-height:36px;background:' + (tab == k ? LIME : 'rgba(255,255,255,.12)') + ';color:' + (tab == k ? GREEN : CREAM), () => { tab = k; arm = ''; msg = ''; adRender(); }); t.setAttribute('data-door-tab', k); tabs.append(t); }); b.append(tabs);
  const list = el('div', 'display:flex;flex-direction:column;gap:8px'), memSet = new Set((mem || []).map(m => m.id));
  const appRow = (r, kind) => { const box = el('div', 'background:rgba(255,255,255,.08);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px'); box.setAttribute('data-door-row', r.id);
    box.append(el('div', 'display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap', [el('b', 'font-size:15px', r.n || '(no username yet)'), el('span', 'font-size:12px;color:#cfe3d9', ago(r.at) + (r.st == 'yes' ? ' · accepted' : r.st == 'no' ? ' · not accepted' : ''))]));
    words(kind, r.a).forEach(w => box.append(el('div', 'font-size:13px;color:#e6efe9', w))); if (r.t) box.append(el('div', 'font-size:14px;font-style:italic;background:rgba(0,0,0,.18);border-radius:8px;padding:6px 8px', '"' + r.t + '"'));
    const row = el('div', 'display:flex;gap:6px;flex-wrap:wrap');
    if (kind == 'join') { if (!memSet.has(r.id)) { const y = btn('Accept', 'background:' + LIME + ';color:' + GREEN + ';font-size:13px;padding:7px 14px;min-height:36px', () => act((r.n || 'Player') + ' is in.', () => d.decide('join', r.id, true, r.n))); y.setAttribute('data-door-yes', r.id); row.append(y); }
      if (r.st == 'wait') { const n = btn('Not now', 'background:transparent;color:' + CREAM + ';border:1.5px solid rgba(237,233,216,.4);font-size:13px;padding:7px 14px;min-height:36px', () => act('Not accepted. They can apply again in 5 minutes.', () => d.decide('join', r.id, false))); n.setAttribute('data-door-no', r.id); row.append(n); } }
    else if (r.st == 'wait') { row.append(btn('Read it', 'background:' + LIME + ';color:' + GREEN + ';font-size:13px;padding:7px 14px;min-height:36px', () => act('Marked as read. To hire, use Staff: hire and manage.', () => d.decide('staff', r.id, true))), btn('Not now', 'background:transparent;color:' + CREAM + ';border:1.5px solid rgba(237,233,216,.4);font-size:13px;padding:7px 14px;min-height:36px', () => act('Not now.', () => d.decide('staff', r.id, false)))); }
    box.append(row); return box; };
  if (tab == 'wait') { const L = J.filter(r => r.st == 'wait'); if (rows.join == null) list.append(el('div', 'font-size:13px', 'Loading...')); else if (!L.length) list.append(el('div', 'font-size:14px;color:#cfe3d9', 'Nobody is waiting.')); L.forEach(r => list.append(appRow(r, 'join'))); }
  if (tab == 'done') { const L = J.filter(r => r.st != 'wait'); if (!L.length) list.append(el('div', 'font-size:14px;color:#cfe3d9', 'Nothing decided yet.')); L.forEach(r => list.append(appRow(r, 'join'))); }
  if (tab == 'staff') { list.append(el('div', 'font-size:13px;color:#cfe3d9', 'Staff applications only reach you. To hire, use Menu > ADMIN > Staff: hire and manage.')); if (!S.length) list.append(el('div', 'font-size:14px;color:#cfe3d9', 'No staff applications yet.')); S.forEach(r => list.append(appRow(r, 'staff'))); }
  if (tab == 'mem') { const inp = el('input', 'font-family:' + FONT + ';font-size:14px;padding:9px 12px;border-radius:10px;border:none;flex:1 1 160px;min-width:0'); inp.placeholder = 'Username'; inp.maxLength = 16; inp.setAttribute('data-door-name', '1');
    const add = btn('Let them in', 'background:' + LIME + ';color:' + GREEN + ';font-size:13px', async () => { const nm = inp.value.trim(); if (!nm) return; let uid = ''; try { uid = await Cl().uidOfName(nm); } catch (e) {} if (!uid) { setMsg('No player called "' + nm + '".'); return; } act(nm + ' is in.', () => d.admit(uid, nm)); }); add.setAttribute('data-door-admit', '1');
    list.append(el('div', 'display:flex;gap:6px;flex-wrap:wrap;align-items:center', [el('span', 'font-size:13px;color:#cfe3d9;flex:1 1 100%', 'Let a player in without an application:'), inp, add]));
    (mem || []).slice().sort((a, c) => (c.at || 0) - (a.at || 0)).forEach(m => { const r = el('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px;background:rgba(255,255,255,.08);border-radius:10px;padding:8px 12px');
      const rm = btn(arm == 'rm' + m.id ? 'YES · TAKE AWAY' : 'Remove', 'background:' + (arm == 'rm' + m.id ? '#c0392b;color:#fff' : 'transparent;color:' + CREAM + ';border:1.5px solid rgba(237,233,216,.4)') + ';font-size:12px;padding:6px 12px;min-height:34px', () => { if (arm != 'rm' + m.id) { arm = 'rm' + m.id; adRender(); return; } arm = ''; act((m.n || 'Player') + ' is no longer accepted. Their progress is kept.', () => d.remove(m.id)); });
      r.append(el('span', 'font-size:14px;font-weight:700', m.n || m.id.slice(0, 8)), rm); list.append(r); }); }
  b.append(list); if (msg) b.append(el('div', 'font-size:13px;font-weight:700;color:' + LIME, msg)); };
const openAdmin = () => { if (adOpen || !D()) return; adOpen = panel('The door: who gets in', () => { adOpen = null; offA.forEach(f => { try { f(); } catch (e) {} }); offA = []; }); tab = 'wait'; arm = ''; msg = ''; rulesOk = null; adRender();
  const d = D(); d.probe().then(() => { rulesOk = true; adRender(); }, () => { rulesOk = false; adRender(); });
  try { offA.push(d.list('join', r => { rows.join = r || []; adRender(); })); offA.push(d.list('staff', r => { rows.staff = r || []; adRender(); })); offA.push(d.members(r => { mem = r || []; adRender(); })); } catch (e) {} };
// ---------- what the main page uses ----------
W.WLDoor = {
  shut, attach:h => { st.hook = h; update(); },
  // menu items: the owner's panel; and for a signed-in player who is not staff, the staff application
  menu:(I, closeMenu) => { const out = [], u = uidNow(), S = staffList() || {}, g = st.gate || {};
    if (ownerAcct() && D()) out.push(I('door', '◆', 'The door: who gets in', () => { closeMenu(); openAdmin(); }, {val:(g.on ? 'ON' : 'off'), valFg:'#F9BF01'}, true));
    else if (u && D() && !S[u]) out.push(I('sapp', '◆', 'Apply to be staff', () => { closeMenu(); openStaffApp(); }, null));
    return out; },
  openAdmin, openStaffApp,
  _dbg:{st, cache, update, setAuth:(uid, member, app, sapp) => { st.uid = uid; st.member = member; st.app = app; st.sapp = sapp; update(); if (stOpen) stRender(); }, view:viewOf, setRows:(j, s, m) => { rows.join = j; rows.staff = s; mem = m; adRender(); }, setRules:v => { rulesOk = v; adRender(); }}
};
update();
})();
