// Wilderland Arcade · BOUNCE UP mode picker (bounce-mode.js): "Classic" or "Skyward".
// Classic Bounce Up (games-more.js) is NOT changed by this file: it asks A.bounceMode once, at the top of mount, and runs exactly as before when this returns null.
//  - A saved Classic run (api.resume.v == 1) always continues in Classic, with no picker.
//  - A saved Skyward run (api.resume.v == 'sky1') always continues in Skyward.
//  - Skyward is released (LIVE = true): everybody gets the picker. If LIVE is set back to false, only the admin preview switch below shows it.
// Skyward itself is in bounce-rpg*.js, loaded only when it is picked. See specs/bounce-skyward.md.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const KEY = 'wl-sky-preview', LIVE = true;   /* LIVE: Skyward is open to everybody since build 23r. Set false to hide the picker again (admins can still preview with the switch below) */
// 48a: auto-jump, for both modes: on (as always) or off (Space or a tap jumps)
A.bounceAuto = v => { if (v === undefined) { try { return localStorage.getItem('wl-bounce-auto') != '0'; } catch (e) { return true; } } try { localStorage.setItem('wl-bounce-auto', v ? '1' : '0'); } catch (e) {} return !!v; };
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e) { return null; } };
const shown = () => LIVE || ls(KEY) == '1';
const FILES = ['music-bounce.js', 'bounce-rpg-core.js', 'bounce-rpg-skills.js', 'bounce-rpg-zones.js', 'bounce-rpg-story.js', 'bounce-rpg-combat.js', 'bounce-rpg-windy.js', 'bounce-rpg-high.js', 'music-bounce2.js', 'bounce-rpg-abil.js', 'bounce-rpg-boss.js', 'bounce-rpg-journal.js', 'bounce-rpg-map.js', 'bounce-rpg.js'];
let loading = null;
const load = () => loading || (loading = FILES.reduce((pr, f) => pr.then(() => new Promise((ok, no) => { const e = document.createElement('script'); e.src = f + '?v=' + (window.WL_BUILD || ''); e.onload = ok; e.onerror = () => no(new Error(f)); document.head.appendChild(e); })), Promise.resolve()).catch(e => { loading = null; throw e; }));
const el = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
const INK = '#121313';
const card = (title, sub, col, fn) => { const b = el('button', 'display:block;width:100%;max-width:340px;margin:10px auto;padding:16px 14px;border:3px solid ' + INK + ';border-radius:18px;background:' + col + ';color:' + INK + ';font:800 20px ' + (A.font || 'sans-serif') + ';cursor:pointer;text-align:center;box-shadow:0 4px 0 ' + INK + ';touch-action:manipulation'); b.type = 'button';
  b.appendChild(el('div', '', title)); b.appendChild(el('div', 'font:600 13px ' + (A.font || 'sans-serif') + ';margin-top:4px;opacity:.85', sub)); b.addEventListener('click', fn); return b; };
A.bounceMode = (host, api, def) => {
  const R = api.resume; if (R && R.v == 1) return null;
  const sky = !!(R && R.v == 'sky1'); if (!sky && !shown()) return null;
  let off = null, dead = false, box = null;
  api.snap && api.snap(() => null);   /* nothing to save while the picker is up; the chosen mode registers its own save */
  const clear = () => { if (box) { box.remove(); box = null; } window.removeEventListener('keydown', key); };
  const classic = () => { if (dead) return; clear(); host.innerHTML = ''; off = def.mount(host, Object.assign({}, api, {_classic:1})); };
  const note = t => { if (box) { const n = box.querySelector('[data-note]'); if (n) n.textContent = t; } };
  const skyward = () => { if (dead) return; note('Loading Skyward...'); load().then(() => { if (dead) return; if (!A.bounceSky) throw new Error('no Skyward'); clear(); host.innerHTML = ''; off = A.bounceSky.mount(host, api, {classic:() => { try { off && off(); } catch(e) {} off = null; classic(); }}); }).catch(() => { note('Skyward could not load. Check your connection, or play Classic.'); }); };
  const key = e => { if (e.key == '1' || e.key == 'c' || e.key == 'C') classic(); else if (e.key == '2' || e.key == 's' || e.key == 'S') skyward(); };
  if (sky) { box = el('div', 'padding:24px;text-align:center;font:700 15px ' + (A.font || 'sans-serif') + ';color:#fff'); box.appendChild(el('div', '', '')).setAttribute('data-note', '1'); host.appendChild(box); skyward(); }
  else { box = el('div', 'padding:22px 14px;text-align:center;background:#bfe6ff;border-radius:16px;min-height:300px');
    box.appendChild(el('div', 'font:900 26px ' + (A.font || 'sans-serif') + ';color:' + INK + ';margin:6px 0 2px', 'BOUNCE UP'));
    box.appendChild(el('div', 'font:600 13px ' + (A.font || 'sans-serif') + ';color:' + INK + ';margin-bottom:10px', 'Pick a mode (keys 1 and 2 work too)'));
    box.appendChild(card('Classic', 'Hop from cloud to cloud, as high as you can', '#ffffff', classic));
    box.appendChild(card('Skyward', 'A big sky to explore: levels, gear and a story', '#F9BF01', skyward));
    { const b = el('button', 'display:inline-block;margin:8px auto 0;padding:9px 16px;border:3px solid ' + INK + ';border-radius:999px;color:' + INK + ';font:800 14px ' + (A.font || 'sans-serif') + ';cursor:pointer'), q = () => { const v = A.bounceAuto(); b.textContent = v ? 'Auto-jump: on' : 'Auto-jump: off (Space jumps)'; b.style.background = v ? '#D5F367' : '#ffffff'; }; b.type = 'button'; b.dataset.gp = 'autojump-pick'; b.onclick = () => { A.bounceAuto(!A.bounceAuto()); q(); b.blur(); }; q(); box.appendChild(b); }
    box.appendChild(el('div', 'font:600 13px ' + (A.font || 'sans-serif') + ';color:' + INK + ';min-height:18px;margin-top:8px', '')).setAttribute('data-note', '1');
    host.appendChild(box); window.addEventListener('keydown', key); }
  return () => { dead = true; clear(); try { off && off(); } catch(e) { console.error('[bounce] close failed', e); } };
};
A.bounceMode.shown = shown;
// ---- admin controls (only in Bounce Up) ----
A.admins = A.admins || {}; A.admins.bounce = (A.admins.bounce || []).concat([
  {label:'Skyward preview switch (only matters while the picker is hidden from players)', run:() => { ls(KEY, ls(KEY) == '1' ? '0' : '1'); A.sfx && A.sfx('blip'); }}]);
})();
