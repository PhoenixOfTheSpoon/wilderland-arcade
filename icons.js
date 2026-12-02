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
  A.icon = {draw, canvas, url, html, el, has:n => !!(A.ICON_DATA || {})[n], list:() => Object.keys(A.ICON_DATA || {}), clear:() => { cache.clear(); urls.clear(); }};
})();
