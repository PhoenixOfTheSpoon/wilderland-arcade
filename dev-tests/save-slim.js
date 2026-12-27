// 35p: slimP keeps the newest 40 sessions and removes the Cog Hollow spare factory (gdata.cog2) ONLY when every machine in it is already on the same
// tile in the current factory (Home and every level), or it holds 3 or fewer. Run: node dev-tests/save-slim.js
const fs = require('fs'), src = fs.readFileSync(__dirname + '/../Wilderland Arcade.dc.html', 'utf8'), line = n => src.split('\n').find(l => l.startsWith('const ' + n + ' = '));
const window = {}; eval([line('slimRoad'), line('cogMaps'), line('cogRedundant'), line('slimP')].join('\n').replace(/^const /mg, 'var '));
let pass = 0, fail = 0; const ok = (n, c, v) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
const b = (...ks) => Object.fromEntries(ks.map(([k, t]) => [k, {t}]));
const cur = {b:b(['1,1', 'belt'], ['2,1', 'smelt'], ['3,1', 'belt'], ['4,4', 'press']), lv:{maps:{cold:{b:b(['5,5', 'gath'], ['6,5', 'belt'])}}}};
const P = (cog2, n) => ({tickets:5, sessLog:Array.from({length:n || 10}, (_, i) => ({t:i})), gdata:{cog:cur, cog2, snowball:{x:1}}});
let r = slimP(P({b:b(['1,1', 'belt'], ['2,1', 'smelt'], ['3,1', 'belt'], ['4,4', 'press']), lv:{maps:{cold:{b:b(['5,5', 'gath'])}}}}));
ok('a spare whose every machine is in the current factory (Home and Coldiron) is removed', !('cog2' in r.gdata) && r.gdata.snowball.x == 1 && r.gdata.cog === cur);
r = slimP(P({b:b(['1,1', 'belt'], ['2,1', 'smelt'], ['3,1', 'belt'], ['4,4', 'press'], ['9,9', 'asm'])}));
ok('a spare with ONE machine the current factory lacks is kept', 'cog2' in r.gdata);
r = slimP(P({b:b(['1,1', 'belt'], ['2,1', 'press'], ['3,1', 'belt'], ['4,4', 'press'])}));
ok('a spare with a different machine on a tile is kept', 'cog2' in r.gdata);
r = slimP(P({b:b(['1,1', 'belt'], ['2,1', 'smelt'], ['3,1', 'belt'], ['4,4', 'press']), lv:{maps:{sunk:{b:b(['1,1', 'gath'])}}}}));
ok('a spare with a level the current factory does not have is kept', 'cog2' in r.gdata);
r = slimP(P({b:b(['7,7', 'belt'])}));
ok('a spare of 3 machines or fewer is removed', !('cog2' in r.gdata));
r = slimP(P(undefined, 200)); ok('session history keeps the newest 40', r.sessLog.length == 40 && r.sessLog[0].t == 0);
const p0 = P(undefined, 12); ok('nothing to trim: the same object comes back (no needless save)', slimP(p0) === p0);
ok('everything else is untouched', slimP(P(undefined, 200)).tickets == 5);
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
