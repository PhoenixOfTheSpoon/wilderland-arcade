// THE BIG ONE P2a · the icon system. Art lives in icons-data.js (A.ICON_DATA); this file draws it.
//   A.icon.draw(g, name, x, y, size)   draw centred at x,y on any canvas (uses a cached bitmap per size, so it is cheap every frame)
//   A.icon.canvas(name, size)          the cached canvas itself
//   A.icon.url(name, size)             a data URL (cached) for <img> / CSS background
//   A.icon.el(name, size)              an <img> element for HTML panels
//   A.icon.html(name, size)            the same as an HTML string, for innerHTML
//   A.icon.has(name), A.icon.list()    which names exist
// Unknown names draw a small grey dot (never throws), so a missing icon is visible but harmless.
(function () { const A = window.Arcade = window.Arcade || {games:{}}, INK = '#221E1F', cache = new Map(), urls = new Map(), DPR = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  const P = new Map(); const path = d => { let q = P.get(d); if (!q) { q = new Path2D(d); P.set(d, q); } return q; };
  const paint = (g, L, s) => { g.save(); g.scale(s/24, s/24); g.lineJoin = 'round'; g.lineCap = 'round';
    for (const [d, fill, stroke, lw] of L) { const p2 = path(d); if (fill && fill != 'none') { g.fillStyle = fill; g.fill(p2); g.strokeStyle = stroke || INK; g.lineWidth = lw || 2; g.stroke(p2); } else { g.strokeStyle = INK; g.lineWidth = (lw || 2) + 1.6; g.stroke(p2); g.strokeStyle = stroke || INK; g.lineWidth = lw || 2; g.stroke(p2); } }
    g.restore(); };
  const canvas = (name, size) => { size = Math.max(4, Math.round(size || 24)); const r = DPR(), k = name + '|' + size + '|' + r; let c = cache.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(size*r); const g = c.getContext('2d'); g.scale(r, r);
    const L = (A.ICON_DATA || {})[name]; if (L) { g.translate(size*.06, size*.06); paint(g, L, size*.88); } else { g.fillStyle = '#9aa3ad'; g.beginPath(); g.arc(size/2, size/2, size*.18, 0, Math.PI*2); g.fill(); }
    if (cache.size > 600) cache.clear(); cache.set(k, c); return c; };
  const draw = (g, name, x, y, size) => { const c = canvas(name, size); g.drawImage(c, x - size/2, y - size/2, size, size); };
  const url = (name, size) => { const k = name + '|' + (size || 24); let u = urls.get(k); if (!u) { u = canvas(name, size).toDataURL(); urls.set(k, u); } return u; };
  const html = (name, size) => '<img alt="" draggable="false" src="' + url(name, size) + '" style="width:' + (size || 24) + 'px;height:' + (size || 24) + 'px;vertical-align:-0.2em">';
  const el = (name, size) => { const i = document.createElement('img'); i.alt = ''; i.draggable = false; i.src = url(name, size); i.style.cssText = 'width:' + (size || 24) + 'px;height:' + (size || 24) + 'px;vertical-align:-0.2em'; return i; };
  // A.icon.text(g, 'Hello {star} 12', x, y, maxW): draws text with {name} icons inline (sized to the font, left aligned); shrinks like wrapClip when too wide.
  // emoji that already have an icon: drawn as the icon wherever A.icon.text is used (the strings can be cleaned up later without changing what players see)
  const EMO = {'❄':'snowflake', '🔷':'frost', '⭐':'star', '♥':'heart', '❤':'heart', '💛':'gheart', '⚪':'snowball', '🎟':'ticket', '🌙':'moon', '🐟':'fish', '🎯':'target', '📗':'book', '📜':'scroll', '📍':'pin', '🔒':'lock', '🏆':'trophy', '🎁':'gift', '🎵':'music', '🪙':'coin', '🧤':'mitten', '🥾':'boots', '🎩':'hat', '🧣':'scarf', '🎒':'backpack', '🏮':'lantern', '🛷':'sled', '☕':'cocoa', '🐾':'paw', '🛡':'shield', '🔨':'hammer', '📌':'pin', '🕯':'candle', '🏰':'castle', '⛏':'pick', '👑':'crown', '🍪':'cookie', '💡':'bulb', '🗺':'map', '⚔':'swords', '🔔':'bell', '🔥':'flame', '🧊':'ice', '🏕':'tent', '🛒':'cart', '⚒':'hammer', '🔦':'bulb', '📅':'calendar', '🕹':'joystick', '🔍':'search', '🎲':'dice', '📊':'chart', '🏠':'house', '⚙':'gear', '🔧':'wrench', '📋':'clipboard', '🏛':'museum', '🏗':'crane', '🦌':'reindeer', '🏍':'snowmobile', '🔮':'globe', '🏪':'shop', '🧰':'chest', '🔑':'key', '🚪':'door', '🚩':'flag'};
  const EK = Object.keys(EMO).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const TOK = new RegExp('\\{([a-z]+)\\}|(' + EK + ')\\uFE0F?', 'g'), HAS = new RegExp('\\{[a-z]+\\}|' + EK);
  const split = s => { const out = []; let last = 0, m; TOK.lastIndex = 0; while ((m = TOK.exec(s))) { out.push(s.slice(last, m.index), m[1] || EMO[m[2]]); last = TOK.lastIndex; } out.push(s.slice(last)); return out; };
  const text = (g, s, x, y, mw) => { s = s == null ? '' : String(s); const f0 = g.font, m = /(\d+(?:\.\d+)?)px/.exec(f0); let px = m ? +m[1] : 12; const parts = split(s);
    const width = () => parts.reduce((w, q, i) => w + (i % 2 ? px*1.15 : g.measureText(q).width), 0); let w = width(); if (mw && w > mw && m) { px = Math.max(px*.7, px*mw/w); g.font = f0.replace(m[0], px + 'px'); w = width(); }
    const al = g.textAlign; g.textAlign = 'left'; let cx = al == 'center' ? x - w/2 : al == 'right' ? x - w : x;
    const bl = g.textBaseline, iy = bl == 'middle' ? y : bl == 'top' || bl == 'hanging' ? y + px*.5 : bl == 'bottom' || bl == 'ideographic' ? y - px*.6 : y - px*.36; parts.forEach((q, i) => { if (i % 2) { draw(g, q, cx + px*.55, iy, px*1.05); cx += px*1.15; } else if (q) { g.fillText(q, cx, y); cx += g.measureText(q).width; } }); g.textAlign = al; g.font = f0; };
  const width = (g, s) => { const m = /(\d+(?:\.\d+)?)px/.exec(g.font), px = m ? +m[1] : 12; return split(String(s == null ? '' : s)).reduce((w, q, i) => w + (i % 2 ? px*1.15 : g.measureText(q).width), 0); };
  // swap(root): in plain-DOM panels (NOT React-managed nodes), mapped emoji inside text become <img> icons sized to the text
  const swap = root => { if (!root || !root.ownerDocument) return 0; const tw = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; let n; while ((n = tw.nextNode())) if (HAS.test(n.nodeValue) && !(n.parentNode && /^(INPUT|TEXTAREA|SCRIPT|STYLE)$/.test(n.parentNode.nodeName))) L.push(n);
    for (const t of L) { const px = Math.round(parseFloat(getComputedStyle(t.parentNode).fontSize) || 14), f = root.ownerDocument.createDocumentFragment(); split(t.nodeValue).forEach((q, i) => { if (i % 2) f.appendChild(el(q, Math.round(px*1.15))); else if (q) f.appendChild(root.ownerDocument.createTextNode(q)); }); t.parentNode.replaceChild(f, t); } return L.length; };
  // Pop-ups that plain-DOM modules add straight to <body> (What's New, toasts, event banners, achievement pops): icons swapped in automatically,
  // also when their text changes later. Anything React renders is left alone (React must own its own text nodes).
  const isReact = n => { try { for (const k in n) if (k.startsWith('__react')) return true; } catch (e) {} return !!(n.querySelector && [...n.querySelectorAll('*')].slice(0, 40).some(c => Object.keys(c).some(k => k.startsWith('__react')))); };
  const watch = n => { if (n.nodeType != 1 || n._wlIco || /^(SCRIPT|STYLE|LINK|CANVAS|IFRAME)$/.test(n.nodeName) || isReact(n)) return; n._wlIco = 1; let q = 0, mo = null; const go = () => { q = 0; if (isReact(n)) { if (mo) mo.disconnect(); return; } try { swap(n); } catch (e) {} }; go();
    mo = new MutationObserver(() => { if (!q) { q = 1; Promise.resolve().then(go); } }); mo.observe(n, {childList:true, subtree:true, characterData:true}); };
  const startBody = () => { if (!document.body) return; [...document.body.children].forEach(watch); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(watch))).observe(document.body, {childList:true}); };
  if (typeof document != 'undefined') { const later = () => setTimeout(startBody, 2500); if (document.readyState == 'complete') later(); else window.addEventListener('load', later); }   /* after React has mounted, so its root is recognised and skipped */
  // A.FT(g, s, x, y, maxW): drop-in for g.fillText that shows mapped emoji as icons (plain text draws exactly as before)
  A.FT = (g, s, x, y, mw) => { if (typeof s == 'string' && HAS.test(s)) return text(g, s, x, y, mw); return mw === undefined ? g.fillText(s, x, y) : g.fillText(s, x, y, mw); };
  // urls(): {name: data-URL} for templates (the shell's {{ ico.trophy }}), built lazily and cached
  let UO = null; const urlMap = () => { if (UO) return UO; UO = {}; Object.keys(A.ICON_DATA || {}).forEach(k => Object.defineProperty(UO, k, {enumerable:true, get:() => url(k, 32)})); return UO; };
  A.icon = {urls:urlMap, EMO, swap, has2:s => HAS.test(String(s)), width, text, draw, canvas, url, html, el, has:n => !!(A.ICON_DATA || {})[n], list:() => Object.keys(A.ICON_DATA || {}), clear:() => { cache.clear(); urls.clear(); }};
})();
