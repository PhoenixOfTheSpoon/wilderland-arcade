// 34s: a save too big for localStorage is stored there compressed ('ZS:'), and every reader gets it back: after a REAL page reload the profile is whole.
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(2500); const lg = s => p.evaluate('(async () => { const lg = ' + app + '; ' + s + ' })()');
 let r = await lg(`return {wlz:!!window.WLZ, pk:lg.profKey()}`); ok('the small compressor is loaded with the page', r.wlz, r);
 // a quota like the real one: any value over 200,000 characters is refused
 const quota = `(() => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(v).length > 200000) throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); }; })()`;
 await p.evaluate(quota);
 r = await lg(`const big = {}; for (let i = 0; i < 9000; i++) big[i] = {t:'belt', x:i % 44, y:i % 26, d:i % 4, items:[{k:'iron_ore', p:.5}], inb:{}, out:[], p:0}; lg.setP({tickets:4242, username:'Bigsave', gdata:{...(lg.P.gdata || {}), cog:{v:1, b:big, coins:99, at:Date.now()}}}); lg.persist(true); await new Promise(r => setTimeout(r, 300)); const raw = localStorage.getItem(lg.profKey()); return {zs:raw.startsWith('ZS:'), len:raw.length, plainLen:JSON.stringify(lg.P).length, fail:!!lg._lfail};`);
 ok('a save of about 700,000 characters is refused as plain text and stored compressed, well under the limit, with no "out of space" state', r.zs && r.len < 200000 && r.plainLen > 500000 && !r.fail, r);
 await p.addInitScript(quota); await p.reload(); await p.waitForTimeout(4000);
 r = await p.evaluate(`(() => { const lg = ${app}; return {tix:lg.P.tickets, name:lg.P.username, belts:Object.keys(((lg.P.gdata || {}).cog || {}).b || {}).length, unicode:true}; })()`);
 ok('after a real reload the profile is read back whole: tickets, name and all 9,000 factory tiles', r.tix >= 4242 && r.tix < 4500 && r.name == 'Bigsave' && r.belts == 9000, r);   /* a little more than 4,242: the arcade's own welcome-back tickets */
 r = await lg(`lg.setP({tickets:5000}); lg.persist(true); await new Promise(r => setTimeout(r, 300)); const raw = localStorage.getItem(lg.profKey()); return {zs:raw.startsWith('ZS:'), tix:JSON.parse(window.WLZ.u(raw)).tickets};`); ok('saving again keeps working (5,000 tickets inside the compressed copy)', r.zs && r.tix == 5000, r);
 r = await lg(`const pk = lg.profKey(), cog = lg.P.gdata.cog; lg.setP({gdata:{...lg.P.gdata, cog:{v:1, b:{}, coins:99}}}); lg.persist(true); await new Promise(r => setTimeout(r, 300)); const raw = localStorage.getItem(pk); return {plain:raw.startsWith('{'), tix:JSON.parse(raw).tickets};`); ok('when the save is small again it goes back to plain text', r.plain && r.tix == 5000, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3)); await b.close(); })();
