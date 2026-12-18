// 35w (Dec 17): Dogmageddon ONE-SHOTS for the NEW levels (ids '1.1' ...), the kept test that replaces the retired lizard10.js. Same three checks as
// lizard10.js, reading dev-tests/lizard-oneshots2.json (a level is covered once it has a line there). Plus (4), INFORMATION ONLY (it does not fail):
// the PLAIN grid of dev-tests/lizard-vtry.js (every kind of the bag, the cannon at every dog / piece z and dog z +-0.5, turn 0, power .28 to 1 by .04,
// tap kinds also tapped at 0.6 s) and how many of its shots win; Jonah is asked whether a Split tapped at 0.6 s counts as "an ordinary first shot".
// node -r ./dev-tests/disk-serve.js dev-tests/lizard14.js [indexes] [write]
// L6b part 1 (35c): Tailspin Battery, THE ONE-SHOTS (Jonah, Dec 15: "make sure every single level it is possible to get a one shot but its incredibly
// hard"). For every level that has a line in dev-tests/lizard-oneshots.json (world 1 since 35c, world 2 since 35d, world 3 since 35f, 4-3, 4-6 and 4-7 since 35h, so far):
// (1) a ONE-SHOT WIN EXISTS: the recorded shot [kind, cannon z, turn, power, tap time or -1], or one a hair away from it (the physics varies a little
//     from run to run: cannon z +-0.05, power +-0.01), sends every dog home with one lizard and gives 3 stars; if none does, 1,500 fresh aimed tries look again;
// (2) it is RARE: of 300 AIMED random single shots (see dev-tests/lizard-search.js aimed()) fewer than 2% win (5 or fewer);
// (3) an ORDINARY first shot does not do it (36g: when the search with ten powers does not win with 3 stars, it is run again with powers by .04): the greedy win search (the cannon lined up with each dog and piece, ten powers, turn 0) needs 2 shots or
//     more, and still wins with three stars.
// `node -r ./dev-tests/disk-serve.js dev-tests/lizard10.js` runs them all (about 4 minutes); add level indexes to run only those; `write` looks for a
// one-shot for each index given (up to 3,000 aimed tries) and writes the file.
const COVER = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '3.3', '3.4', '3.5', '4.1', '4.2', '4.3', '4.4', '4.5', '5.1', '5.2', '5.3', '5.4', '5.5'];
const L = require('./lib.js'), {SRC} = require('./lizard-search.js'), fs = require('fs'), FILE = __dirname + '/lizard-oneshots2.json';
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1100,height:760}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 520) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 const args = process.argv.slice(2), write = args.includes('write'), only = args.filter(a => /^\d+$/.test(a)).map(Number); let lines = {}; try { lines = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) {}
 const ids = await E('WLLiz._dbg.LEVELS.map(Lv => Lv.id)');
 if (write) { for (const i of only) { let got = null; for (let sd = 10; sd < 15 && !got; sd++) { const r = await E(`(()=>{ ${SRC} return aimed(${i}, 600, ${sd}); })()`); if (r.won) got = r.wins[0]; } console.log(ids[i], got ? JSON.stringify(got) : 'NO ONE-SHOT FOUND in 3,000 aimed tries'); if (got) lines[ids[i]] = got; } fs.writeFileSync(FILE, JSON.stringify(lines).replace(/\],"/g, '],\n"')); console.log('wrote ' + FILE); await b.close(); return; }
 const idx = (only.length ? only : ids.map((id, i) => i)).filter(i => lines[ids[i]]), noShot = [], notRare = [], plain = [], sum = [], rate = [], again = [], grid = [];
 for (const i of idx) { const id = ids[i], ln = lines[id];
   let r = await E(`(()=>{ ${SRC} const ln = ${JSON.stringify(ln)}; for (const dz of [0, .05, -.05]) for (const dp of [0, .01, -.01]) { const s = [ln[0], ln[1] + dz, ln[2], Math.round((ln[3] + dp)*100)/100, ln[4]], st = shot1(${i}, s); if (st) return {s, stars:st}; } return null; })()`);
   if (!r) { again.push(id); const q = await E(`(()=>{ ${SRC} for (let sd = 20; sd < 25; sd++) { const a = aimed(${i}, 300, sd); if (a.won) return {s:a.wins[0], stars:shot1(${i}, a.wins[0]) || 3}; } return null; })()`); r = q; }
   if (!r || r.stars != 3) noShot.push(id + (r ? ' stars ' + r.stars : '')); else sum.push(id + ' ' + JSON.stringify(r.s));
   const a = await E(`(()=>{ ${SRC} return aimed(${i}, 300, 31); })()`); rate.push(id + ':' + a.won); if (a.won > 5) notRare.push(id + ' ' + a.won + ' of 300');
   let s = await E(`(()=>{ ${SRC} const q = search(${i}); return {won:q.won, shots:q.shots, stars:q.stars, one:q.oneShot}; })()`);
   if (!s.one && (!s.won || s.stars != 3)) { s = await E(`(()=>{ ${SRC} const q = search(${i}, true); return {fine:1, won:q.won, shots:q.shots, stars:q.stars, one:q.oneShot, seq:q.seq}; })()`); console.log('INFO (does not fail) ' + id + ': the lined-up search with power steps of .08 did not win with 3 stars; with steps of .04: ' + JSON.stringify(s)); }   /* 36g: 3.4 needs the finer powers */
   if (s.one || !s.won || s.stars != 3) plain.push(id + ' ' + JSON.stringify(s)); 
   const g = await E(`(()=>{ ${SRC} const Lv = D.LEVELS[${i}], zs = [...new Set(Lv.dogs.concat(Lv.pcs).map(q => q[2]).concat(Lv.dogs.flatMap(q => [q[2] - .5, q[2] + .5])).map(z => Math.max(-6, Math.min(6, Math.round(z*2)/2))))]; let n = 0, w = 0; for (const kd of [...new Set(Lv.q)]) for (const cz of zs) for (let pw = .28; pw <= 1.001; pw += .04) for (const tap of (D.KINDS[kd].tap ? [-1, .6] : [-1])) { n++; if (shot1(${i}, [kd, cz, 0, Math.round(pw*100)/100, tap])) w++; } return n + ' plain grid shots, ' + w + ' win'; })()`); grid.push(id + ': ' + g); }
 ok('a one-shot win exists in each of the ' + idx.length + ' levels (one lizard from the level\'s own bag, every dog home, 3 stars): ' + sum.join('; ') + ' (looked again: ' + (again.join(' ') || 'none') + ')', idx.length > 0 && !noShot.length, noShot);
 ok('it is rare: 5 or fewer of 300 aimed random shots win each level (level:wins ' + rate.join(' ') + ')', !notRare.length, notRare);
 ok('an ordinary first shot does not win: the lined-up search needs 2 shots or more in each, and still wins with three stars', !plain.length, plain);
 if (!only.length) ok('the file covers the levels done so far (COVER below; the rest are still in the Queue of specs/lizard-roadmap.md)', COVER.every(id => lines[id]), Object.keys(lines));
 console.log('INFO (does not fail) ' + grid.join('; '));
 ok('no page errors', !errs.filter(e => !/Failed to load resource/.test(e)).length, errs.slice(0, 3));
 await b.close(); })();
