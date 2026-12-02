// Offline check of every written track in music-areas.js: bar lengths, token names, chord names, no hold after a rest, and no two tracks sharing a melody (also when transposed)
const s = ['music-areas.js', 'music-bounce.js'].map(f => require('fs').readFileSync(__dirname + '/../' + f, 'utf8')).join('\n');   /* music-bounce.js = the Bounce Up: Skyward tracks */ const T = []; let bad = 0; const say = (...a) => { bad++; console.log('FAIL', ...a); };
const NOTE = {C:0, 'C#':1, D:2, 'D#':3, E:4, F:5, 'F#':6, G:7, 'G#':8, A:9, 'A#':10, B:11};
global.window = {WLMusic:{addArea:(id, S, r) => { let bars = 0; const shape = [];
  for (const sec of new Set(S.form)) { const P = S[sec], ch = P.ch.split(/\s+/).filter(Boolean), bs = P.mel.split('|').map(b => b.trim().split(/\s+/)); if (bs.length != ch.length) say(id, sec, 'bars', bs.length, 'chords', ch.length);
    bs.forEach((b, i) => { if (b.length != (S.beats || 8)) say(id, sec, 'bar', i + 1, 'has', b.length, 'tokens'); b.forEach((t, j) => { if (t != '.' && t != '-' && !/^[A-G]#?\d$/.test(t)) say(id, sec, 'token', t); if (t == '.' && j > 0 && b[j - 1] == '-') say(id, sec, 'bar', i + 1, 'hold after a rest'); }); });
    ch.forEach(c => { if (!/^[A-G][#b]?m?$/.test(c)) say(id, 'chord', c); });
    if (sec != 'I') { const notes = P.mel.split(/\s+/).filter(t => /^[A-G]/.test(t)).map(t => NOTE[t.slice(0, -1)] + 12*(+t.slice(-1))); shape.push(sec + ':' + notes.slice(1, 17).map((n, i) => n - notes[i]).join(',')); } }
  S.form.forEach(sec => { bars += S[sec].ch.split(/\s+/).filter(Boolean).length; }); if (bars < 32) say(id, 'only', bars, 'bars'); T.push({id, n:S.n, bars, bpm:S.bpm, r, shape}); }}};
new Function(s)();
const fam = id => /^dump\d$/.test(id) ? 'dump' : id;   // Dumpling's three themes are ONE tune on purpose
const seen = {}; T.forEach(t => t.shape.forEach(sh => { const k = sh.slice(2); if (seen[k] && seen[k] != fam(t.id)) say('same melody shape in', seen[k], 'and', t.id, sh.slice(0, 1)); seen[k] = fam(t.id); }));
const names = new Set(T.map(t => t.n)), regs = T.flatMap(t => t.r); if (names.size != T.length) say('two tracks share a name'); if (new Set(regs).size != regs.length) say('a region has two tracks');
console.log((bad ? 'FAIL ' : 'PASS ') + T.length + ' written tracks checked: ' + T.map(t => t.id + ' ' + t.bars + ' bars @' + t.bpm).join(' · '));
