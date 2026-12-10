// Wilderland Arcade · SUGAR SIEGE the Sugar Workshop (sugar-workshop.js, 29v). Jonah, Dec 9 (kids' suggestions, approved): "more upgrades".
// Six more upgrades in the Keep panel (K), each to level 5, bought with Chocolate Coins for this level (like Hero power; saved with the run):
//   Sharper Candy   every tower +8% damage a level        Long Shots      every tower +5% range a level
//   Quick Hands     every tower (and your wand) +6% faster   Sturdy Walls   every building +15% health a level
//   Bulk Sugar      every building 4% cheaper a level      Sweet Profits   +6% Chocolate Coins a level
// Jonah was asleep: these six and the prices are my calls (MORNING-REPORT question 201).
(function(){
'use strict';
const SS = window.WLSugar = window.WLSugar || {}, MAXL = 5, COST = [0, 120, 220, 380, 600, 900];
const UP = {dmg:{n:'Sharper Candy', d:'Every tower does more damage', per:.08, txt:l => '+' + Math.round(8*l) + '% tower damage'},
  rng:{n:'Long Shots', d:'Every tower reaches further', per:.05, txt:l => '+' + Math.round(5*l) + '% tower range'},
  rate:{n:'Quick Hands', d:'Every tower, and your wand, fires faster', per:.06, txt:l => '+' + Math.round(6*l) + '% faster'},
  tough:{n:'Sturdy Walls', d:'Every building has more health', per:.15, txt:l => '+' + Math.round(15*l) + '% building health'},
  cheap:{n:'Bulk Sugar', d:'Every building costs less', per:-.04, txt:l => Math.round(4*l) + '% cheaper buildings'},
  coin:{n:'Sweet Profits', d:'More Chocolate Coins from everything', per:.06, txt:l => '+' + Math.round(6*l) + '% Chocolate Coins'}};
const KS = Object.keys(UP);
const lv = (R, k) => (R && R.wk && R.wk[k]) | 0;
const W = SS.wk = {UP, COST, MAXL};
const R0 = () => SS.X && SS.X.R;
W.mul = k => 1 + UP[k].per*lv(R0(), k);
W.buy = (k, X, bMaxHP) => { const R = X.R, l = lv(R, k); if (!UP[k] || l >= MAXL) return false; const c = COST[l + 1]; if (R.coins < c) return false;
  const before = k == 'tough' ? R.spots.map(b => b && !b.rub ? bMaxHP(b) : 0) : null; R.coins -= c; R.wk = Object.assign({}, R.wk || {}, {[k]:l + 1});
  if (before) R.spots.forEach((b, i) => { if (b && !b.rub) b.hp += bMaxHP(b) - before[i]; });   // tougher walls take effect at once
  return true; };
W.rows = (c, X, ui) => { const R = X.R; const hh = document.createElement('div'); hh.textContent = 'Sugar Workshop'; hh.style.cssText = 'font-weight:900;font-size:15px;margin:12px 0 2px'; c.append(hh);
  KS.forEach(k => { const u = UP[k], l = lv(R, k), cst = COST[l + 1];
    c.append(ui.row(u.n + ' · level ' + l, u.d + '. ' + (l ? 'Now ' + u.txt(l) + '. ' : '') + (l >= MAXL ? '(max)' : 'Next: ' + u.txt(l + 1)), l >= MAXL ? [] : [ui.B(cst + ' ◉', () => { if (!W.buy(k, X, ui.bMaxHP)) { ui.sfx('bad'); X.say('Not enough Chocolate Coins'); return; } ui.sfx('coin'); ui.save(); ui.renderUI(); }, {background:R.coins >= cst ? '#e4588f' : '#c8a0b0'})])); }); };
})();
