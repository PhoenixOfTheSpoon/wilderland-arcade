// THE LAST EMBER (48w): the 3D dragon RPG. The game itself lives in last-ember/ (its own page, plain ES modules, three.js r170) and runs in a frame here,
// so none of its code, keys or styles can touch the arcade, and closing the frame gives all of its memory back.
// Save: gdata.ember, written at most every 10 s and once more on closing. No tickets, no admin tools (Jonah, Dec 31: "no admin mode period").
// The game finds window.WLEmber.bridge (load, save, exit, ready, who). Work on the game in last-ember/, never here.
(function(){
  const NAME = 'The Last Ember'; let ov = null, fr = null, api = null, pend = null, last = 0, tm = 0, ask = null, wait = null;
  const flush = () => { clearTimeout(tm); tm = 0; if (!pend || !api) return; const o = pend; pend = null; last = Date.now(); try { api.cloud.set(JSON.parse(JSON.stringify(o))); } catch (e) { console.error('[ember] save', e); } };
  const away = () => { try { ask && ask(); } catch (e) {} flush(); };
  const hush = on => { try { const M = window.WLMusic; M && M.setMuted && M.setMuted(on || !!(window.Arcade && window.Arcade.muted)); } catch (e) {} };
  const bridge = {
    load:() => { try { const s = api && api.cloud.get(); return s && s.lvl ? s : null; } catch (e) { return null; } },
    save:o => { pend = o; if (!ov) return; const w = 10000 - (Date.now() - last); if (w <= 0) flush(); else if (!tm) tm = setTimeout(flush, w); },
    ready:f => { ask = f; if (wait) { wait.remove(); wait = null; } try { fr.contentWindow.focus(); } catch (e) {} },
    who:() => { try { return api.profKey(); } catch (e) { return 'guest'; } },
    exit:() => setTimeout(() => window.WLEmber.close(), 0) };
  window.WLEmber = { bridge, isOpen:() => !!ov,
    open:a => { if (ov) return; api = a; pend = null; last = 0; ask = null; ov = document.createElement('div'); ov.className = 'wl-ember'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', NAME); ov.style.cssText = 'position:fixed;inset:0;z-index:99960;background:#1d1019;overflow:hidden';
      fr = document.createElement('iframe'); fr.title = NAME; fr.allow = 'fullscreen; autoplay; clipboard-write'; fr.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block'; fr.src = new URL('last-ember/index.html?v=' + encodeURIComponent(window.WL_BUILD || ''), document.baseURI).href;
      // a way out while it loads (and if it never does); the game has its own Back to the arcade buttons
      wait = document.createElement('button'); wait.textContent = 'Back to the arcade'; wait.style.cssText = 'position:absolute;right:16px;top:16px;min-height:44px;padding:8px 18px;border:1px solid rgba(255,214,170,.35);border-radius:4px;background:#23121c;color:#fff1dd;font:700 16px system-ui,sans-serif;cursor:pointer'; wait.onclick = () => window.WLEmber.close();
      ov.append(fr, wait); document.body.append(ov); hush(true); window.addEventListener('pagehide', away); fr.focus(); },
    close:() => { if (!ov) return; away(); window.removeEventListener('pagehide', away); const el = ov; ov = null; try { const c = fr.contentDocument.getElementById('c'), g = c && (c.getContext('webgl2') || c.getContext('webgl')), x = g && g.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch (e) {} fr = null; wait = null; el.remove(); hush(false); try { api && api.closed && api.closed(); } catch (e) {} },
    _frame:() => fr };
})();
