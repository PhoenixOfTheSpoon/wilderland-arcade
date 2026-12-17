// 35o: a packed save over 800,000 characters is split across profiles/{uid} and profiles/{uid}/parts/1..8 in one batch, and joined on load.
// Runs the REAL firebase-sync.js with the Firebase imports replaced by an in-memory stand-in (no network, no emulator). Run: node dev-tests/save-split.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)); let src = fs.readFileSync(path.join(here, '..', 'firebase-sync.js'), 'utf8');
const STORE = {}; let commits = 0, failNext = false;
globalThis.__fx = { STORE, doc: (db, ...p) => p.join('/'), getDocFromServer: async k => ({ exists: () => k in STORE, data: () => STORE[k] }), setDoc: async (k, v, o) => { STORE[k] = o && o.merge ? { ...(STORE[k] || {}), ...v } : v; },
  writeBatch: () => { const ops = []; return { set: (k, v, o) => ops.push([k, v, o]), commit: async () => { if (failNext) { failNext = false; throw new Error('denied'); } ops.forEach(([k, v, o]) => { STORE[k] = o && o.merge ? { ...(STORE[k] || {}), ...v } : v; }); commits++; } }; },
  serverTimestamp: () => 'TS' };
const grab = re => { const m = src.match(re); if (!m) throw new Error('not found: ' + re); return m[0]; };
const lines = src.split('\n'), pick = p => lines.filter(l => l.startsWith(p)).join('\n');
const body = [pick('const b64 = '), pick('const zip = '), pick('const unz = '), grab(/const PART_MAX[\s\S]*?return out; \};/),
  'const db = {}, FROZEN = false; const { doc, getDocFromServer, setDoc, writeBatch, serverTimestamp } = globalThis.__fx;',
  'const WLCloud = {', grab(/  async loadProfile\(uid\)[\s\S]*?\n  \/\/ 32c/).replace(/\n  \/\/ 32c$/, ''), grab(/  async saveProfile\(uid, P, meta, bk, prev\)[\s\S]*?\{ merge: true \}\); \},/), '};', 'export { WLCloud };'].join('\n');
const tmp = path.join(here, '..', '.save-split-tmp.mjs'); fs.writeFileSync(tmp, body);
let pass = 0, fail = 0; const ok = (n, c, v) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 200) : '')); };
try {
  const mod = await import(pathToFileURL(tmp).href + '?' + Date.now()); const C = mod.WLCloud;
  // a save that packs to well over 800,000: random text does not compress
  const { randomBytes } = await import('crypto'); const big = randomBytes(1200000).toString('hex');   // 2,400,000 characters that barely compress
  const P = { tickets: 5, blob: big };
  await C.saveProfile('u1', P, { name: 'Jonah' });
  const main = STORE['profiles/u1'], parts = Object.keys(STORE).filter(k => k.startsWith('profiles/u1/parts/'));
  ok('a save that packs past 800,000 is split: the main document has a ZP header and every document is under 900,000', main.data.startsWith('ZP:') && main.data.length < 900000 && parts.length >= 2 && parts.every(k => STORE[k].data.length < 900000), { n: main.data.slice(0, 20), parts: parts.length, sizes: parts.map(k => STORE[k].data.length) });
  ok('it was one batch (all or nothing)', commits == 1, commits);
  const back = await C.loadProfile('u1'); const BP = back && (back.P || back);
  ok('loading joins the pieces back into the same save', BP && BP.blob === big && BP.tickets === 5, BP && { t: BP.tickets, len: BP.blob && BP.blob.length });
  // a piece from another save: refuse, never "empty"
  const keep = STORE['profiles/u1/parts/1']; STORE['profiles/u1/parts/1'] = { ...keep, stamp: 'zzz' }; let threw = false; try { await C.loadProfile('u1'); } catch (e) { threw = true; } ok('a piece from another save makes loading fail loudly (not an empty save)', threw); STORE['profiles/u1/parts/1'] = keep;
  // a small save after a big one: plain again, the old pieces are ignored
  await C.saveProfile('u1', { tickets: 9 }, { name: 'Jonah' }); const b2 = await C.loadProfile('u1'); const B2 = b2 && (b2.P || b2);
  ok('a small save afterwards is stored plain and loads by itself', !STORE['profiles/u1'].data.startsWith('ZP:') && B2 && B2.tickets === 9, B2);
  // a refused batch changes nothing
  const before = JSON.stringify(STORE); failNext = true; let t2 = false; try { await C.saveProfile('u1', P, {}); } catch (e) { t2 = true; } ok('a refused split upload throws and leaves the cloud copy as it was', t2 && JSON.stringify(STORE) === before);
} finally { fs.unlinkSync(tmp); }
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
