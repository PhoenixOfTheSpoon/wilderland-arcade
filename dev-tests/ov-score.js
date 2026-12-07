// 25m: Overall leaderboard: achievements count far more than rebirths
const fs = require('fs'); const src = fs.readFileSync('Wilderland Arcade.dc.html', 'utf8'); const m = src.match(/const ovScore = x => ([^;]+);/); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
const ov = new Function('x', 'return ' + m[1]);
ok('one achievement tier (1,000) beats 100,000 rebirths (250)', ov({al:1}) == 1000 && ov({rb:100000}) == 250, [ov({al:1}), ov({rb:100000})]);
ok('a player with 40 tiers and 5 rebirths outranks one with 10 tiers and 90,000 rebirths', ov({al:40, rb:5}) > ov({al:10, rb:90000}), [ov({al:40, rb:5}), ov({al:10, rb:90000})]);
ok('more rebirths never lowers the score, an empty row is 0, and a bad number does not break it', ov({rb:10}) > ov({rb:9}) && ov({}) == 0 && ov({rb:-5}) == 0);
console.log(fails ? 'FAILS: ' + fails : 'ALL PASS');
