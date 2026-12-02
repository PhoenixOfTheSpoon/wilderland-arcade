// P1a: run the browser dev-tests with NO local server.
// Usage: NODE_OPTIONS="--require ./dev-tests/disk-serve.js" node dev-tests/<test>.js   (run-set.sh does this for you)
// Every request to http://localhost:8770/... is answered from the repo on disk (Playwright route), so nothing listens on a port.
// Service workers are blocked in test contexts so they can't serve a stale copy around the route.
const fs = require('fs'), path = require('path'), pw = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.svg':'image/svg+xml', '.mp3':'audio/mpeg', '.woff2':'font/woff2', '.otf':'font/otf', '.md':'text/markdown', '.webmanifest':'application/manifest+json'};
const serve = t => t.route(/^http:\/\/localhost:8770\//, route => {
  const u = new URL(route.request().url()); let rel = decodeURIComponent(u.pathname); if (rel.endsWith('/')) rel += 'index.html';
  const f = path.join(ROOT, rel); if (!f.startsWith(ROOT)) return route.fulfill({status:403, body:'no'});
  fs.readFile(f, (e, body) => e ? route.fulfill({status:404, body:'not found'}) : route.fulfill({status:200, body, headers:{'content-type':TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control':'no-store'}}));
});
const noSW = o => Object.assign({}, o || {}, {serviceWorkers:'block'});
for (const bt of [pw.chromium, pw.firefox, pw.webkit]) {
  const launch = bt.launch.bind(bt);
  bt.launch = async (...a) => { const b = await launch(...a), nc = b.newContext.bind(b), np = b.newPage.bind(b);
    b.newContext = async (o, ...x) => { const c = await nc(noSW(o), ...x); await serve(c); return c; };
    b.newPage = async (o, ...x) => { const p = await np(noSW(o), ...x); await serve(p.context()); return p; };
    return b; };
}
module.exports = {serve, ROOT};
