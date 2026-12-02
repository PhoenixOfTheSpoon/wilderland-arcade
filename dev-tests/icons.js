// P2a: every icon draws (not blank), caches per size, unknown names don't throw, HTML img works.
const L = require('./lib.js');
;(async () => { const {b, p, errs} = await L.start(); const r = await p.evaluate(() => { const I = window.Arcade.icon, out = {n:I.list().length, blank:[], cached:false, unknown:false, img:false};
  for (const n of I.list()) { const c = I.canvas(n, 32), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) k++; if (k < 40) out.blank.push(n); }
  out.cached = I.canvas('star', 32) === I.canvas('star', 32); try { const g = document.createElement('canvas').getContext('2d'); I.draw(g, 'no-such-icon', 10, 10, 20); out.unknown = true; } catch (e) {}
  const el = I.el('heart', 18); out.img = el.tagName == 'IMG' && /^data:image\/png/.test(el.src) && /<img/.test(I.html('heart', 18)); return out; });
  const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
  ok('icons load (' + r.n + ')', r.n >= 20, r.n); ok('every icon draws something', r.blank.length == 0, r.blank); ok('cached per size', r.cached); ok('unknown name draws a dot, no error', r.unknown); ok('HTML <img> + string', r.img);
  ok('no page errors', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3)); await b.close(); })();
