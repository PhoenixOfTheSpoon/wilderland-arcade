// node dev-tests/save-fields.js   (no browser; run from the repo root)
// Every top-level key the game writes with setP({...}) / patch = {...} must be on the save list (DEF + PEXTRA in "Wilderland Arcade.dc.html"),
// or it is silently thrown away on reload (how Wilderland Wonders kept disappearing, fixed in 19w).
const fs = require('fs'), h = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8');
const i = h.indexOf('const DEF = () =>'), j = h.indexOf('const PFIELDS', i); const src = h.slice(i, j).replace(/\/\/[^\n]*/g, '');
const KEYS = new Set(new Function(src + '; return [...Object.keys(DEF()), ...PEXTRA];')());
// keys that are written with setP but are deliberately NOT saved (none today); add here with a reason if ever needed
const TRANSIENT = new Set([]);
const files = ['Wilderland Arcade.dc.html', ...fs.readdirSync('.').filter(f => f.endsWith('.js'))]; const miss = {};
const scan = (s, start) => { let d = 0, k = [], tok = '', want = true;
  for (let q = start; q < s.length; q++) { const c = s[q];
    if ('{[('.includes(c)) { d++; if (d == 1) { want = true; tok = ''; } continue; } if ('}])'.includes(c)) { d--; if (d == 0) return k; continue; }
    if (d == 1) { if (c == ',') { want = true; tok = ''; continue; } if (want) { if (/\w/.test(c)) tok += c; else if (c == ':' && tok) { k.push(tok); want = false; tok = ''; } else if (c == '.') want = false; } } } return k; };
for (const f of files) { const s = fs.readFileSync(f, 'utf8'); for (const pat of ['setP({', 'patch = {']) { let p = 0; while ((p = s.indexOf(pat, p)) >= 0) { const st = p + pat.length - 1; for (const k of scan(s, st)) if (!KEYS.has(k) && !TRANSIENT.has(k)) (miss[k] = miss[k] || new Set()).add(f); p = st + 1; } } }
const bad = Object.keys(miss); console.log(KEYS.size + ' saved fields'); for (const k of bad) console.log('  ✗ NOT SAVED: ' + k + '  (' + [...miss[k]].join(', ') + ')');
for (const k of ['wonders', 'road', 'rbAt', 'favs']) console.log((KEYS.has(k) ? '  ✓ ' : '  ✗ ') + k + ' is saved');
console.log(bad.length ? bad.length + ' FAIL' : 'all setP fields are saved'); process.exit(bad.length ? 1 : 0);
