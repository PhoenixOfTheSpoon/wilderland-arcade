// Wilderland Arcade · ACCESS GATE (gate.js) · specs/bans.md part 2 + 3. Loaded FIRST, before any arcade file.
// A banned (or kicked) player gets no access at all, not even for a moment on reload:
//   · MARKED DEVICE (this device has seen a ban before): the page is stopped right here. No arcade file runs, the save is never read, and the
//     ban screen shows before any network call. Guest play is blocked too. The only ways in: the ban ends or is lifted (checked with the server as
//     the banned account), or a DIFFERENT, unbanned person signs in (shared Chromebook). With no answer from the server the device stays blocked.
//   · UNMARKED DEVICE: the arcade loads behind the loading screen ("Checking…"), which stays up and keeps the page untouchable until the server has
//     answered: sign-in state → own ban record + email ban → kick list. If the server can't be reached within 4 s the arcade opens anyway, so a slow
//     school network never locks everyone out. (A banned account still can't write anything: that is enforced by firestore.rules, not here.)
//   · LIVE: after the arcade opens, the player's own ban record and the kick list are watched; a ban closes everything within a moment.
// The marker lives in localStorage AND IndexedDB (either one is enough). Kicks use the same marker, with a countdown.
// This file is plain old JavaScript on purpose (it must run before anything else, on old Chromebooks too).
(function(){
  'use strict';
  var MK = 'wl-ban-mark', PASS = 'wl-gate-pass', TIMEOUT = 4000, T0 = Date.now();
  var V = (function(){ try { var s = document.currentScript && document.currentScript.src || ''; var m = /[?&]v=([^&]+)/.exec(s); return m ? m[1] : ''; } catch (e) { return ''; } })();
  var G = window.WLGate = {state:'checking', mark:null, log:[]};
  var note = function(s){ G.log.push([Date.now() - T0, s]); };
  var live = function(m){ return !!m && typeof m == 'object' && (m.until === 0 || m.until > Date.now()); };
  var readLS = function(){ try { var m = JSON.parse(localStorage.getItem(MK)); return m && typeof m == 'object' ? m : null; } catch (e) { return null; } };
  // ---- the second copy of the marker (IndexedDB) ----
  var idb = function(fn){ try { var r = indexedDB.open('wl-arcade-gate', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('k'); }; r.onsuccess = function(){ try { fn(r.result.transaction('k', 'readwrite').objectStore('k')); } catch (e) {} }; } catch (e) {} };
  var setMark = function(m){ G.mark = m; try { localStorage.setItem(MK, JSON.stringify(m)); } catch (e) {} idb(function(st){ st.put(m, 'mark'); }); };
  var clearMark = function(){ G.mark = null; try { localStorage.removeItem(MK); } catch (e) {} idb(function(st){ st.put(null, 'mark'); }); };
  var getPass = function(){ try { return sessionStorage.getItem(PASS) || ''; } catch (e) { return ''; } }, setPass = function(v){ try { if (v) sessionStorage.setItem(PASS, v); else sessionStorage.removeItem(PASS); } catch (e) {} };
  var reload = function(){ note('reload'); if (G.noReload) { G.wantReload = (G.wantReload || 0) + 1; return; } try { location.reload(); } catch (e) {} };
  var markFrom = function(r){ return {until:r.ban.until, reason:String(r.ban.reason || '').slice(0, 200), kick:r.ban.kick ? 1 : 0, uid:r.uid || '', email:r.email || '', at:Date.now()}; };
  // ---- the cloud (firebase-sync.js). Loaded early by the gate; the arcade reuses the same script tag. ----
  var cloud = function(cb){ if (window.WLCloud && window.WLCloud.access) return cb(window.WLCloud); var done = false, go = function(){ if (!done && window.WLCloud && window.WLCloud.access) { done = true; cb(window.WLCloud); } };
    window.addEventListener('wlcloud-ready', go);
    if (!document.querySelector('script[data-wlcloud]')) { var fm = document.createElement('script'); fm.type = 'module'; fm.src = 'firebase-sync.js' + (V ? '?v=' + V : ''); fm.setAttribute('data-wlcloud', '1'); fm.onerror = function(){ window.WL_CLOUD_ERR = true; try { window.dispatchEvent(new Event('wlcloud-error')); } catch (e) {} }; (document.head || document.documentElement).appendChild(fm); } };
  var ask = function(cb){ cloud(function(C){ var p; try { p = C.access(); } catch (e) { return cb(null); } p.then(function(r){ cb(r || null); }, function(){ cb(null); }); }); };

  // =============== the ban screen (marked device) ===============
  var el = function(tag, css, txt){ var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  var fmtLeft = function(ms){ var s = Math.max(0, Math.ceil(ms/1000)), m = Math.floor(s/60); return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); };
  var screen = null, tick = null;
  var draw = function(m, info){ if (!document.body) document.documentElement.appendChild(document.createElement('body')); if (screen) screen.remove(); if (tick) clearInterval(tick);
    var kick = !!m.kick, BTN = 'font:700 14px system-ui,-apple-system,sans-serif;border-radius:999px;padding:10px 18px;cursor:pointer;border:2px solid #cfe3d8;background:transparent;color:#cfe3d8;';
    screen = el('div', 'position:fixed;inset:0;z-index:2147483647;background:#0b2e24;color:#ffffff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;box-sizing:border-box;text-align:center;font-family:system-ui,-apple-system,sans-serif;overflow:auto;'); screen.id = 'wl-gate'; screen.setAttribute('role', 'alert');
    screen.appendChild(el('div', 'font-size:13px;font-weight:700;letter-spacing:.2em;color:#D5F367;', 'WILDERLAND ARCADE'));
    screen.appendChild(el('div', 'font-size:30px;font-weight:800;max-width:640px;', kick ? 'You’ve been kicked for a little while' : 'You’re banned from Wilderland Arcade'));
    if (m.reason) screen.appendChild(el('div', 'font-size:17px;font-weight:600;max-width:560px;color:#ffe9a8;', 'Reason: ' + m.reason));
    var when = el('div', 'font-size:16px;font-weight:600;color:#cfe3d8;', ''); screen.appendChild(when);
    var setWhen = function(){ if (m.until === 0) { when.textContent = 'This ban is permanent.'; return; } var left = m.until - Date.now(); if (left <= 0) { clearMark(); setPass(''); reload(); return; } when.textContent = kick ? 'You can come back in ' + fmtLeft(left) : 'Until ' + new Date(m.until).toLocaleString([], {weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}); };
    setWhen(); if (m.until !== 0) tick = setInterval(setWhen, 1000);
    screen.appendChild(el('div', 'font-size:14px;font-weight:500;color:#9fb8ad;max-width:520px;', kick ? 'Take a short break. This page lets you back in by itself.' : 'Talk to your teacher if you think this is a mistake.'));
    // a different (unbanned) person may sign in on a shared computer; nothing here leads into the arcade for the banned account or a guest
    var row = el('div', 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:10px;'), msg = el('div', 'font-size:13px;font-weight:600;color:#ffb8a8;min-height:18px;max-width:520px;', info && info.msg || '');
    if (info && info.cloud) { var C = info.cloud, who = info.who;
      if (who) { var out = el('button', BTN, 'Sign out'); out.onclick = function(){ msg.textContent = ''; setPass(''); Promise.resolve(C.signOut()).then(function(){ check(m, 'Signed out.'); }, function(){ msg.textContent = 'Couldn’t sign out. Try again.'; }); }; row.appendChild(out); }
      else { var gg = el('button', BTN, 'Someone else? Sign in with Google'); gg.onclick = function(){ msg.textContent = ''; Promise.resolve(C.google(true)).then(function(){ check(m, ''); }, function(){ msg.textContent = 'Sign-in didn’t work. Try again.'; }); }; row.appendChild(gg);
        var em = el('input', 'font:600 14px system-ui;border-radius:10px;border:2px solid #cfe3d8;padding:8px 10px;background:#0f3a2d;color:#fff;width:170px;'), pw = el('input', 'font:600 14px system-ui;border-radius:10px;border:2px solid #cfe3d8;padding:8px 10px;background:#0f3a2d;color:#fff;width:130px;'), go = el('button', BTN, 'Sign in'); em.type = 'email'; em.placeholder = 'email'; em.setAttribute('aria-label', 'Email'); pw.type = 'password'; pw.placeholder = 'password'; pw.setAttribute('aria-label', 'Password');
        go.onclick = function(){ msg.textContent = ''; if (!em.value || !pw.value) { msg.textContent = 'Type an email and a password.'; return; } Promise.resolve(C.signIn(em.value.trim().toLowerCase(), pw.value, true)).then(function(){ check(m, ''); }, function(){ msg.textContent = 'That email and password didn’t work.'; }); };
        var row2 = el('div', 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;'); row2.appendChild(em); row2.appendChild(pw); row2.appendChild(go); screen.appendChild(row); screen.appendChild(row2); row = null; } }
    if (row) screen.appendChild(row); screen.appendChild(msg); document.body.appendChild(screen); };
  // marked device: ask the server who is here. Only a clear "this account is not banned" opens anything.
  var check = function(m, saidMsg){ ask(function(r){ if (G.state != 'banned') return; if (!r) { note('no answer: stay blocked'); draw(m, {msg:saidMsg || ''}); setTimeout(function(){ check(readLS() || m, ''); }, 6000); return; }
      cloud(function(C){ if (r.ban) { var nm = markFrom(r); setMark(nm); note('still banned'); draw(nm, {cloud:C, who:r.uid, msg:saidMsg}); return; }
        if (r.admin) { setPass(r.uid); reload(); return; }
        if (r.uid && (r.uid == m.uid || (m.email && r.email == m.email))) { note('ban is over: marker cleared'); clearMark(); setPass(''); reload(); return; }   // the banned account, and the server says it is not banned any more
        if (r.uid) { note('a different, unbanned account'); setPass(r.uid); reload(); return; }
        draw(m, {cloud:C, who:'', msg:saidMsg}); }); }); };
  var block = function(m){ G.state = 'banned'; G.mark = m; window.WL_BLOCKED = true; note('blocked by the device marker'); try { window.stop(); } catch (e) {}
    var kill = function(){ var x = document.querySelectorAll('x-dc, #wl-boot'); for (var i = 0; i < x.length; i++) x[i].remove(); };   /* belt and braces if the browser kept parsing */
    kill(); try { new MutationObserver(kill).observe(document.documentElement, {childList:true, subtree:true}); } catch (e) {}
    draw(m, null); check(m, ''); };

  // =============== the loading-screen gate (unmarked device, or a marked device with a signed-in pass) ===============
  var hold = function(on){ window.WL_GATE_HOLD = on; var x = document.querySelector('x-dc'); if (x) { if (on) x.setAttribute('inert', ''); else x.removeAttribute('inert'); } var t = document.getElementById('wl-boot-txt'); if (on && t) t.textContent = 'Checking…'; };
  var release = function(r){ if (G.state == 'ok') return; G.state = 'ok'; note('open'); hold(false); if (window.WL_BOOT_WANT && window.WL_BOOT_DONE) window.WL_BOOT_DONE(); watch(r); };
  var ban = function(r){ note('banned: marking this device'); setMark(markFrom(r)); setPass(''); window.WL_BANNED = true; reload(); };
  var decide = function(m, r){ if (G.state != 'checking') return; if (r.ban && !r.admin) return ban(r); if (r.admin) return release(r);
    if (m) { if (r.uid && (r.uid == m.uid || (m.email && r.email == m.email))) { clearMark(); setPass(''); return release(r); } if (r.uid && getPass() == r.uid) return release(r); setPass(''); return reload(); }   /* a guest (or the wrong account) on a marked device: back to the ban screen */
    release(r); };
  var pending = function(m){ G.state = 'checking'; G.mark = m; hold(true); var keep = setInterval(function(){ if (G.state == 'checking') hold(true); else clearInterval(keep); }, 50);   /* the page is still being built: keep it untouchable */
    var tryIt = function(){ ask(function(r){ if (G.state != 'checking') return; if (r) return decide(m, r); note('no answer'); if (m) setTimeout(tryIt, 5000); else release(null); }); };
    tryIt(); if (!m) setTimeout(function(){ if (G.state == 'checking') { note('timeout: opening (unmarked device)'); release(null); } }, Math.max(0, TIMEOUT - (Date.now() - T0))); };
  // after the arcade is open: a ban or kick that arrives now, a sign-in, or a sign-out on a marked device
  var watching = '', offBan = null;
  var watch = function(r){ cloud(function(C){ var uid = r && r.uid || '';
      var listen = function(u){ if (offBan) { try { offBan(); } catch (e) {} offBan = null; } watching = u; if (u && C.banListen) offBan = C.banListen(u, function(d){ if (live(d)) ban({uid:u, email:(C.me && C.me() || {}).email || '', ban:{until:d.until, reason:d.reason}}); }); };
      if (!(r && r.admin)) listen(uid);
      window.addEventListener('wl-ctrl', function(){ var me = C.me && C.me(); if (!me || !C.kickedUntil || (me.email == 'jonah@wilderland.academy' && me.google)) return; var k = C.kickedUntil(me.uid); if (k > Date.now()) ban({uid:me.uid, email:me.email, ban:{until:k, reason:'', kick:1}}); });
      var first = true; if (C.onAuth) C.onAuth(function(u){ if (first) { first = false; if ((u && u.uid || '') == uid) return; } var id = u && u.uid || ''; if (id == watching && !(id == '' && live(readLS()))) return;
        if (!id) { listen(''); if (live(readLS())) { setPass(''); reload(); } return; }   /* signed out on a marked device: no guest play */
        ask(function(q){ if (!q) return; if (q.ban && !q.admin) return ban(q); if (!q.admin) listen(q.uid || ''); }); }); }); };

  // =============== start ===============
  var m = readLS(); if (m && !live(m)) { clearMark(); m = null; }   /* a kick or temporary ban whose time is up */
  if (m && !getPass()) block(m); else { pending(m);
    if (!m) idb(function(st){ var q = st.get('mark'); q.onsuccess = function(){ var x = q.result; if (live(x) && G.state == 'checking') { note('marker restored from the second copy'); try { localStorage.setItem(MK, JSON.stringify(x)); } catch (e) {} reload(); } }; }); }
  G.adm = {mark:function(){ return readLS(); }, set:setMark, clear:clearMark, live:live};
})();
