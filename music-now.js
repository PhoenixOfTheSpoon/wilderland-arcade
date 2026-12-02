// "NOW PLAYING" NOTE (music overhaul part 3): a small line of text for a few seconds when the tune changes. It names the written track (music-areas.js),
// a playlist song or a credited song file. It sits in the top right corner, lets clicks and taps through, and can be switched off in Settings.
// Setting: localStorage 'wl-now-playing' = 'off' to hide it (anything else = on). Nothing else is saved.
(() => {
  const A = window.Arcade = window.Arcade || {};
  const KEY = 'wl-now-playing';
  const isOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  const setOn = v => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} if (!v) hide(); };
  let el = null, last = '', hideT = 0, shown = '';
  const hide = () => { if (el) el.style.opacity = '0'; shown = ''; };
  const show = name => { if (!el) { el = document.createElement('div'); el.id = 'wl-now-playing'; el.setAttribute('aria-live', 'polite');
      el.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483000;max-width:min(70vw,340px);padding:6px 10px;border-radius:10px;background:rgba(18,26,38,.82);color:#f4efe6;border:2px solid #10151c;font:700 12px/1.25 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .35s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      document.body.appendChild(el); }
    el.textContent = 'Now playing: ' + name; shown = name; el.style.opacity = '1'; clearTimeout(hideT); hideT = setTimeout(hide, 3200); };
  const tick = () => { const M = window.WLMusic; if (!M || !M.nowPlaying) return; if (M.audible && !M.audible()) return; let np; try { np = M.nowPlaying(); } catch (e) { return; }
    const id = (np && np.id) || ''; if (id == last) return; const first = last === ''; last = id;
    if (!id || !np.n || np.n == 'Area music' || !isOn() || document.hidden) return; show(np.n); };
  setInterval(tick, 600);
  A.nowPlaying = {on:isOn, setOn, state:() => ({on:isOn(), shown, last, text:el ? el.textContent : '', visible:!!el && el.style.opacity == '1'}), poke:tick};
})();
