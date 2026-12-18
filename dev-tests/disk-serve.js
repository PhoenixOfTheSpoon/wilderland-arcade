// P1a: run the browser dev-tests with NO local server.
// Usage: NODE_OPTIONS="--require ./dev-tests/disk-serve.js" node dev-tests/<test>.js   (run-set.sh does this for you)
// Every request to http://localhost:8770/... is answered from the repo on disk (Playwright route), so nothing listens on a port.
// Service workers are blocked in test contexts so they can't serve a stale copy around the route.
const fs = require('fs'), path = require('path'), pw = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.mp3':'audio/mpeg', '.woff2':'font/woff2', '.otf':'font/otf', '.md':'text/markdown', '.webmanifest':'application/manifest+json'};
const serve = t => t.route(/^http:\/\/localhost:8770\//, route => {
  const u = new URL(route.request().url()); let rel = decodeURIComponent(u.pathname); if (rel.endsWith('/')) rel += 'index.html';
  const f = path.join(ROOT, rel); if (!f.startsWith(ROOT)) return route.fulfill({status:403, body:'no'});
  fs.readFile(f, (e, body) => e ? route.fulfill({status:404, body:'not found'}) : route.fulfill({status:200, body, headers:{'content-type':TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control':'no-store'}}));
});
// A test's own route that calls route.continue() would send a localhost:8770 request to the (absent) network: turn that into fallback() so disk-serve answers it.
const LOCAL = /^http:\/\/localhost:8770\//;
const wrapR = r => new Proxy(r, {get:(t, k) => { if (k == 'continue' && LOCAL.test(t.request().url())) return o => t.fallback(o); const v = t[k]; return typeof v == 'function' ? v.bind(t) : v; }});
const hook = t => { const rt = t.route.bind(t); t.route = (u, h, o) => rt(u, (route, req) => h(wrapR(route), req), o); return t; };
const noSW = o => Object.assign({}, o || {}, {serviceWorkers:'block'});
for (const bt of [pw.chromium, pw.firefox, pw.webkit]) {
  const launch = bt.launch.bind(bt);
  bt.launch = async (...a) => { const b = await launch(...a), nc = b.newContext.bind(b), np = b.newPage.bind(b);
    b.newContext = async (o, ...x) => { const c = await nc(noSW(o), ...x); await serve(c); hook(c); const npg = c.newPage.bind(c); c.newPage = async () => hook(await npg()); return c; };
    b.newPage = async (o, ...x) => { const p = await np(noSW(o), ...x); await serve(p.context()); hook(p.context()); return hook(p); };
    return b; };
}
module.exports = {serve, ROOT};
