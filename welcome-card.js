// WELCOME-CARD (27i): a first visit gets one short card with three steps. Skippable; once closed it never shows again on this device
// (localStorage 'wl-welcome-1'). It is not shown to anyone who has already played (tickets earned or a game played).
//   WLWelcome.maybe(api)   api = {fresh:() => bool, open:{prizes, workshop}}   called once by the host after the page is up
//   WLWelcome.show(api)    show it now (used by Help)
(function () { const KEY = 'wl-welcome-1';
  const seen = () => { try { return localStorage.getItem(KEY) == '1'; } catch (e) { return true; } }, mark = () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} };
  const svg = d => '<svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true"><g fill="none" stroke="#121313" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + d + '</g></svg>';
  const STEPS = [['Play games to earn tickets', 'Tap any game on the floor. Every game pays tickets.', '<rect x="6" y="12" width="28" height="18" rx="3" fill="#D5F367"/><path d="M13 21h6M16 18v6M26 19v0M29 23v0"/>'],
    ['Spend them at the Prize Counter', 'Prizes, pets and things for your avatar.', '<rect x="8" y="16" width="24" height="16" fill="#EA55AB"/><path d="M6 16h28M20 16v16M20 16c-8-10-12 0 0 0c8-10 12 0 0 0"/>'],
    ['Upgrade in the Workshop', 'Upgrades make every game pay more.', '<path d="M10 30l12-12M22 18a6 6 0 1 1 8-8l-5 1-1 5z" fill="#64CDF5"/>']];
  // A brand-new player does not need the list of recent updates: mark What's New as read (same keys qol.js uses) and take away one that is already up.
  const skipWN = () => { try { const Q = window.WLQ; if (Q && Q.WN) { localStorage.setItem('wl-wn', Q.WN.v); localStorage.setItem('wl-wn-seen', JSON.stringify(Q.WN.items.map(q => q[1]))); } } catch (e) {} document.querySelectorAll('.wlq-ov').forEach(o => { if (/^\s*What.s new/.test(o.innerText || '')) o.remove(); }); };
  const show = api => { if (document.querySelector('.wl-wel')) return; if (api && api.fresh) { skipWN(); setTimeout(skipWN, 1500); setTimeout(skipWN, 5000); } const ov = document.createElement('div'); ov.className = 'wl-wel'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Welcome');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99980;background:rgba(18,19,19,.8);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Uncut Sans","Inter",system-ui,sans-serif';
    const close = () => { mark(); ov.remove(); document.removeEventListener('keydown', key, true); };
    const key = e => { if (e.key == 'Escape' || e.key == 'Enter') { e.preventDefault(); e.stopPropagation(); close(); } };
    const card = document.createElement('div'); card.style.cssText = 'background:#EDE9D8;color:#121313;border:3px solid #121313;border-radius:18px;max-width:460px;width:100%;padding:18px;max-height:92vh;overflow:auto';
    card.innerHTML = '<div style="font-weight:800;font-size:20px;letter-spacing:.04em;margin-bottom:10px">WELCOME TO THE ARCADE</div>' +
      STEPS.map((s, i) => '<div style="display:flex;gap:12px;align-items:center;background:#fff;border:2px solid #121313;border-radius:12px;padding:10px;margin-bottom:8px">' + svg(s[2]) +
        '<div><div style="font-weight:800;font-size:15px">' + (i + 1) + '. ' + s[0] + '</div><div style="font-size:13px;color:#3b3b3b">' + s[1] + '</div></div></div>').join('') +
      '<div style="font-size:12px;color:#3b3b3b;margin:6px 0 12px">Press ? any time for help. START HERE at the top shows where everything is.</div>';
    const b = document.createElement('button'); b.className = 'wl-wel-go'; b.textContent = 'Got it, let me play'; b.style.cssText = 'width:100%;min-height:48px;border:3px solid #121313;border-radius:999px;background:#F9BF01;color:#121313;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit';
    b.onclick = close; card.appendChild(b); ov.appendChild(card); document.body.appendChild(ov); document.addEventListener('keydown', key, true); try { b.focus(); } catch (e) {} };
  window.WLWelcome = {show, seen, maybe:api => { if (seen()) return false; if (!api || !api.fresh || !api.fresh()) { mark(); return false; } show(api); return true; }};
})();
