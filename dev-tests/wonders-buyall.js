// Wonders: Buy all (cheapest first, one Undo) + the reveal pop-up obeys the Notifications setting
const L = require('./lib.js');
(async()=>{ const {b, p, errs} = await L.start({}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const r = await p.evaluate(() => { const WW = window.WLW || window.WLWonders || window.Wonders; if (!WW) return {none:Object.keys(window).filter(k => /^WL/.test(k))};
   const mk = stars => { const S = {P:{stars, starsSpent:0, wonders:{}}, toasts:[]}; S.a = {P:() => S.P, setP:x => { S.P = {...S.P, ...x}; }, toast:t => S.toasts.push(t), sfx:() => {}, log:() => {}}; return S; };
   const o = {}; document.querySelectorAll('.wlw-pop').forEach(n => n.remove());
   const A1 = mk(0); o.none = WW.buyAll(A1.a) === false && A1.P.starsSpent == 0;
   const A2 = mk(5000), pl = WW.planAll(A2.P); o.plan = [pl.n, pl.cost]; WW.buyAll(A2.a); o.spent = A2.P.starsSpent; o.levels = Object.values(A2.P.wonders).reduce((n, v) => n + v, 0); o.left = 5000 - A2.P.starsSpent; o.pop = document.querySelectorAll('.wlw-pop').length; o.canMore = WW.planAll(A2.P).n;
   o.undo = WW.undo(A2.a) && A2.P.starsSpent == 0 && Object.keys(A2.P.wonders).length == 0;
   const A3 = mk(1e30); WW.buyAll(A3.a); o.all = WW.owned(A3.P); o.pin = A3.P.wonders.fpin | 0; o.toasts = A3.toasts.filter(t => /SET COMPLETE|COLLECTION/.test(t)).length;
   // single buy: pop-up only when notifications are ON
   const one = m => { localStorage.setItem('wl-notif', m); document.querySelectorAll('.wlw-pop').forEach(n => n.remove()); const S = mk(1e6), el0 = document.createElement('div'); WW.panel({...S.a, rerender:() => {}}).querySelector('button.wlw-buy.ok').click(); const n = document.querySelectorAll('.wlw-pop').length; document.querySelectorAll('.wlw-pop').forEach(x => x.remove()); return [n, Object.keys(S.P.wonders).length, S.toasts.length]; };
   o.on = one('all'); o.few = one('few'); o.off = one('off'); localStorage.removeItem('wl-notif');
   const S4 = mk(5000), box = WW.panel({...S4.a, rerender:() => {}}); o.btn = [...box.querySelectorAll('button')].map(x => x.textContent).find(t => /Buy all/.test(t)); return o; });
 if (r.none && r.none.length) { console.log('FAIL no Wonders global', r.none); await b.close(); return; }
 ok('Buy all with no stars buys nothing', r.none === true);
 ok('Buy all spends what the plan says, cheapest first, until nothing more is affordable', r.plan[0] > 1 && r.spent == r.plan[1] && r.levels == r.plan[0] && r.left >= 0 && r.canMore == 0, r);
 ok('Buy all shows no pop-ups', r.pop == 0); ok('one Undo takes the whole Buy all back', r.undo === true);
 ok('with endless stars it buys every Wonder (never the Founder’s Pin) and announces the sets', r.all > 20 && r.pin == 0 && r.toasts > 1, [r.all, r.pin, r.toasts]);
 ok('Notifications ON: buying one shows the reveal', r.on[0] == 1 && r.on[1] == 1, r.on); ok('Notifications FEW or OFF: no pop-up, the purchase still happens', r.few[0] == 0 && r.few[1] == 1 && r.off[0] == 0 && r.off[1] == 1, [r.few, r.off]);
 ok('the Wonders shop has a Buy all button', /Buy all · \d+ level/.test(r.btn || ''), r.btn);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();
