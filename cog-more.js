// Wilderland Arcade · COG HOLLOW · MORE / LESS (cog-more.js, 34l). Jonah, Dec 15: "all the tabs in the cog hollow is confusing, show only essential
// tabs unless you click the more, and show less by clicking less". The top row shows only the ESSENTIAL buttons: Levels, Research, Contracts, Recipes,
// Quest help, Project, a level's own warning buttons (Tide, Vents), zoom (+ - Fit) and Jams. A MORE button at the end shows every other button; it then
// reads LESS. The choice is saved (G.barMore = 1 when everything is shown; one added field). Nothing is removed: every button is still there under More.
// HOW: every non-essential button gets the attribute data-xtra; while the row has the class cog-less a style rule hides those (it wins over the
// buttons' own show / hide code). A MutationObserver marks buttons that other add-ons add later, so new add-ons need to do nothing.
(function () {
  'use strict';
  const CX = window.WLCogX = window.WLCogX || {}, K = () => CX.K;
  const KEEP_B = {project:1, quest:1, tide:1, surge:1, more:1, research:1, contracts:1, recipes:1}, KEEP_V = {in:1, out:1, fit:1, jam:1}, KEEP_T = /^(Research|Contracts|Recipes)\b/;
  const essential = e => { const d = e.dataset || {}; return !!(d.levels || KEEP_B[d.b] || KEEP_V[d.v] || KEEP_T.test((e.textContent || '').trim())); };
  let bar = null, btn = null, obs = null;
  const mark = () => { if (!bar) return; bar.querySelectorAll('button').forEach(e => { if (e == btn) return; if (essential(e)) e.removeAttribute('data-xtra'); else e.setAttribute('data-xtra', '1'); }); };
  const paint = () => { const G = K().G, more = !!(G && G.barMore); bar.classList.toggle('cog-less', !more); btn.textContent = more ? 'Less' : 'More'; btn.title = more ? 'Show only the main buttons' : 'Show every button'; bar.append(btn); try { K().layout(); } catch (e) {} };
  const op = CX.opened; CX.opened = () => { if (op) op(); const k = K(); bar = CX.btnBar; if (!bar) return;
    if (!document.getElementById('cog-more-css')) { const st = document.createElement('style'); st.id = 'cog-more-css'; st.textContent = '.cog-less [data-xtra]{display:none !important}'; document.head.append(st); }
    btn = k.el('button', {font:'900 12px "Uncut Sans",system-ui,sans-serif', height:'30px', padding:'0 12px', borderRadius:'10px', border:'2px solid #121313', background:'#121313', color:'#EDE9D8', cursor:'pointer'}, 'More'); btn.dataset.b = 'more';
    btn.onclick = () => { const G = K().G; G.barMore = G.barMore ? 0 : 1; K().save(); paint(); btn.blur(); };
    mark(); paint(); if (obs) obs.disconnect(); obs = new MutationObserver(() => { mark(); if (bar.lastElementChild != btn) bar.append(btn); }); obs.observe(bar, {childList:true, subtree:true}); };
  CX.more = {essential, set:v => { K().G.barMore = v ? 1 : 0; paint(); }};
})();
