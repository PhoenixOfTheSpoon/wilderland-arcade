// Wilderland Arcade · offline support (service worker). After ONE visit with internet, the arcade opens and plays with no internet at all.
// What it keeps on the device: the page, every game file of the current build, fonts, icons, the music, and the Firebase library files.
// What it NEVER touches: sign-in, cloud saves, leaderboards and every other online request (they go straight to the network and simply wait until it is back).
// Saves are not stored here: they stay where they always were (on the device first, the cloud when online). Nothing in this file can change a save.
const CACHE = 'wl-arcade-1', PAGE_WAIT = 3500;
const LIVE = /firestore\.googleapis\.com|identitytoolkit|securetoken|firebaseio\.com|firebasedatabase\.app|firebaseinstallations|accounts\.google|apis\.google|google-analytics|googletagmanager/;
const LIB = /^https:\/\/www\.gstatic\.com\/firebasejs\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// a filter page or an error page that comes instead of a game file is never kept, and one that was kept before is not used (42d)
const wrong = (req, res) => { try { return !!res && res.type != 'opaque' && /\.[a-z0-9]+$/i.test(new URL(req.url).pathname) && !/\.html$/i.test(new URL(req.url).pathname) && /text\/html/i.test(res.headers.get('content-type') || ''); } catch (e) { return false; } };
const put = async (req, res) => { try { if (res && !wrong(req, res) && (res.status == 200 || res.type == 'opaque')) { const c = await caches.open(CACHE); await c.put(req, res.clone()); } } catch (e) {} return res; };
const hit = async (req, loose) => { const c = await caches.open(CACHE); const m = await c.match(req); if (m && wrong(req, m)) { await c.delete(req); return undefined; } return m || (loose ? await c.match(req, {ignoreSearch:true}) : undefined); };
// the page itself: the network if it answers quickly, otherwise the copy on the device (so a slow or dead connection still opens the arcade)
const page = async req => { const got = fetch(req).then(r => put(req, r)); try { const r = await Promise.race([got, new Promise((_, no) => setTimeout(() => no(new Error('slow')), PAGE_WAIT))]); if (r && r.ok) return r; } catch (e) {} const c = await hit(req, true); if (c) return c; return got; };
// files stamped with a build number never change: the device copy first
// 42d (Jonah: "it was supposed to work offline"): a new build comes out many times a day, and its files may not all be here yet. With no internet, or when it hangs for 12 s, the same file of the build before is used.
const first = async req => { const c = await hit(req); if (c) return c; const old = () => hit(req, true), got = fetch(req).then(r => put(req, r)); got.catch(() => {});
  try { const r = await Promise.race([got, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 12000))]); if (r && r.ok && !wrong(req, r)) return r; return (await old()) || r; } catch (e) { return (await old()) || got; } };
// everything else that is safe to keep: the device copy now, a fresh copy in the background
const swr = async req => { const c = await hit(req), net = fetch(req).then(r => put(req, r)).catch(() => null); return c || (await net) || Response.error(); };
// music is asked for in pieces (Range): cut the piece out of the copy on the device
const range = async req => { const c = await hit(new Request(req.url)); if (!c) return fetch(req); const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''), buf = await c.arrayBuffer(), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1; if (a >= buf.byteLength) return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + buf.byteLength}});
  return new Response(buf.slice(a, b + 1), {status:206, headers:{'Content-Type':c.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range':'bytes ' + a + '-' + b + '/' + buf.byteLength, 'Content-Length':String(b - a + 1), 'Accept-Ranges':'bytes'}}); };
self.addEventListener('fetch', e => { const req = e.request; if (req.method != 'GET') return; let u; try { u = new URL(req.url); } catch (x) { return; } if (LIVE.test(u.hostname + u.pathname)) return; const mine = u.origin == self.location.origin; if (!mine && !LIB.test(req.url)) return; if (mine && /\/sw\.js$/.test(u.pathname)) return;
  if (req.headers.has('range')) return e.respondWith(range(req).catch(() => fetch(req)));
  if (req.mode == 'navigate' || (mine && /(\.html|\/)$/.test(u.pathname))) return e.respondWith(page(req));
  if ((mine && u.searchParams.has('v')) || LIB.test(req.url)) return e.respondWith(first(req).catch(() => fetch(req)));
  e.respondWith(swr(req)); });
// the page sends the full list of files of its build: fetch them all in the background, then drop the files of older builds (only once the new set is complete)
self.addEventListener('message', e => { const d = e.data || {}; if (d.type != 'wl-keep' || !Array.isArray(d.urls)) return; e.waitUntil((async () => { const c = await caches.open(CACHE); let bad = 0, done = 0, mine = 0;
  const todo = d.urls.slice(), hand = async () => { while (todo.length) { const url = todo.shift(), own = url.startsWith(self.location.origin); try { const req = new Request(url, LIB.test(url) ? {mode:'cors'} : {}); const m = await c.match(req); if (m && !wrong(req, m)) { done++; continue; } const r = await fetch(req); if (r.ok && !wrong(req, r)) { await c.put(req, r); done++; } else { bad++; if (own) mine++; } } catch (x) { bad++; if (own) mine++; } } };
  await Promise.all([hand(), hand(), hand(), hand()]);   /* four at a time: the list has every game and picture now */
  if (!mine && d.build) for (const k of await c.keys()) { const u = new URL(k.url); if (u.origin == self.location.origin && u.searchParams.has('v') && u.searchParams.get('v') != d.build) await c.delete(k); }
  const cs = await self.clients.matchAll(); cs.forEach(cl => cl.postMessage({type:'wl-kept', done, bad, build:d.build})); })()); });
