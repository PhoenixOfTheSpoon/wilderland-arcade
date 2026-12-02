// Frontier quest balance table: node dev-tests/fq-balance.js  (reads the 8 snow-fq-*.js data files; changes nothing)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), R = {};
global.window = {Arcade:{snowFQ:{add:(k, L) => { R[k] = L; }}}};
fs.readdirSync(root).filter(f => /^snow-fq-.*\.js$/.test(f)).sort().forEach(f => { new Function('window', fs.readFileSync(path.join(root, f), 'utf8'))(global.window); });
const kind = q => q.chain ? 'chain' + q.id.slice(-1) : q.hidden ? 'hidden' : q.wander ? 'wander' : 'region' + q.r.slice(-1);
const rows = {}, realms = Object.keys(R);
realms.forEach(k => R[k].forEach(q => { const key = kind(q), o = (rows[key] = rows[key] || {}), a = (o[k] = o[k] || {frost:0, flakes:0, xp:0, n:0, boss:[], waves:[], t:[]}); a.frost += q.rw.frost || 0; a.flakes += q.rw.flakes || 0; a.xp += q.rw.xp || 0; a.n++;
  q.steps.forEach(s => { if (s.k == 'boss') a.boss.push(s.hp); if (s.k == 'waves') a.waves.push(s.waves.map(w => w.length).join('+')); if (s.t && /course|timed|defend/.test(s.k)) a.t.push(s.k[0] + s.t); }); }));
const out = []; const P = s => out.push(s);
P('| quest slot | ' + realms.join(' | ') + ' |'); P('|---|' + realms.map(() => '---').join('|') + '|');
Object.keys(rows).sort().forEach(key => P('| ' + key + ' (frost / flakes / xp) | ' + realms.map(k => { const a = rows[key][k]; return a ? a.frost + ' / ' + a.flakes + ' / ' + a.xp + (a.n > 1 ? ' (' + a.n + ' quests)' : '') : '-'; }).join(' | ') + ' |'));
P(''); P('| realm | quests | total frost | total flakes | total xp | boss hp | wave sizes | timers (c course, t timed, d defend) |'); P('|---|---|---|---|---|---|---|---|');
realms.forEach(k => { const L = R[k], sum = f => L.reduce((n, q) => n + (q.rw[f] || 0), 0), all = {boss:[], waves:[], t:[]}; Object.keys(rows).forEach(key => { const a = rows[key][k]; if (a) { all.boss.push(...a.boss); all.waves.push(...a.waves); all.t.push(...a.t); } });
  P('| ' + k + ' | ' + L.length + ' | ' + sum('frost') + ' | ' + sum('flakes') + ' | ' + sum('xp') + ' | ' + all.boss.join(', ') + ' | ' + all.waves.join('; ') + ' | ' + all.t.join(' ') + ' |'); });
const foes = {}; realms.forEach(k => R[k].forEach(q => q.steps.forEach(s => { [].concat(s.foes || [], ...(s.waves || []), s.foe || []).forEach(f => { (foes[k] = foes[k] || {})[f] = ((foes[k] || {})[f] || 0) + 1; }); })));
P(''); P('| realm | quest foes used (count) |'); P('|---|---|'); realms.forEach(k => P('| ' + k + ' | ' + Object.entries(foes[k] || {}).map(e => e[0] + ' ' + e[1]).join(', ') + ' |'));
console.log(out.join('\n'));
