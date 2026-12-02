// THE BIG ONE P2a · emoji census (node only, no browser): how many emojis each game file still has, biggest first.
// Also the OLD-SAVE CHECK: emojis used as object keys or ids ({'🎩':…}, id:'🎩') are SAVE DATA in old saves, so a batch must map them, never just replace them.
// Usage: node dev-tests/no-emoji.js [--max N]   (exit code 1 if the total is above N: use it once the batches are done)
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..');
const EM = /\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*/gu;
const files = fs.readdirSync(ROOT).filter(f => /\.(js|html)$/.test(f) && !/^(sw|firebase-sync|support)\.js$/.test(f));
let total = 0; const rows = [], keys = [];
for (const f of files) { const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), n = (s.match(EM) || []).length; total += n; if (n) rows.push([n, f]);
  const K = s.match(/['"](\p{Extended_Pictographic}[^'"]{0,3})['"]\s*:|\bid\s*:\s*['"]\p{Extended_Pictographic}/gu); if (K) keys.push([K.length, f]); }
rows.sort((a, b) => b[0] - a[0]); keys.sort((a, b) => b[0] - a[0]);
console.log('EMOJIS LEFT: ' + total + ' in ' + rows.length + ' files'); rows.forEach(([n, f]) => console.log(String(n).padStart(6) + '  ' + f));
console.log('\nOLD-SAVE CHECK: emoji used as keys/ids (map these, do not replace): ' + (keys.length ? '' : 'none')); keys.forEach(([n, f]) => console.log(String(n).padStart(6) + '  ' + f));
const mx = process.argv.indexOf('--max'); if (mx > 0 && total > +process.argv[mx + 1]) process.exit(1);
