// 31h: Cog Hollow Stage 1 in the real page: the Make / Move tool groups, keys (Q, E, 9, A, I), tapping a machine opens its card, upgrading from the card,
// "Keep what it needs", filters picked by tapping icons, Escape closes the card first, the quest line, and a phone-size screen.
const L = require('./lib.js');
const run = async (vp, phone) => { const {b, p, errs, app} = await L.start({ctx:{viewport:vp}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + (phone ? '[phone] ' : '') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
  const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), D = 'WLCog._dbg';
  await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500);
  await E('document.querySelector("[data-ok]") && document.querySelector("[data-ok]").click()'); await W(200);
  const tapCell = async (x, y) => { const r = await E(`(()=>{ const c = document.querySelector("[aria-label='Cog Hollow'] canvas").getBoundingClientRect(); return {l:c.left, t:c.top, w:c.width, h:c.height}; })()`); const ts = Math.max(18, Math.floor(Math.min(r.w/22, (r.h - 60)/13))), ox = Math.floor((r.w - 22*ts)/2); await p.mouse.click(r.l + ox + x*ts + ts/2, r.t + 56 + y*ts + ts/2); };
  const tools = () => E('[...document.querySelectorAll("[data-tool]")].map(x => x.dataset.tool).join()');
  let r = await tools(); ok('the toolbar shows the Make tools, Remove and Look, with Make / Factory / Move tabs', r == 'belt,gath,smelt,press,wire,asm,del,look' && await E('document.querySelectorAll("[data-grp]").length') == 3, r);
  await p.keyboard.press('q'); await W(150); await p.keyboard.press('q'); await W(150); r = await tools(); ok('Q twice: past the Factory tools to the Move tools', r == 'split,merge,filt,sort,arm,tunnel,chest,bin,del,look', r);
  await p.keyboard.press('e'); await p.keyboard.press('e'); await W(150); r = await tools(); ok('E twice goes back', r.startsWith('belt,'), r);
  await p.keyboard.press('9'); await W(150); r = await E('document.querySelector("[data-tool=filt]") && document.querySelector("[data-tool=filt]").style.borderColor'); ok('9 picks the Filter Splitter (and shows the Move group)', !!r, r);
  // a smelter, tapped: its card
  await E(`(()=>{ const d = ${D}; d.set({coins:5000, store:{iron_plate:2}, keep:{}}); d.place('smelt', 10, 6, 0); })()`);
  await p.keyboard.press('3'); await W(100); await tapCell(10, 6); await W(300);
  r = await E('(()=>{ const c = document.querySelector("[data-card]"); return c && {t:c.dataset.card, txt:c.innerText.slice(0, 400)}; })()'); ok('tapping a machine opens its card: what it does now, Mk II next, the cost', r && r.t == 'smelt' && /Smelter Mk I/.test(r.txt) && /Next: Mk II/.test(r.txt) && /80 coins/.test(r.txt), r);
  await E('document.querySelector("[data-keep-need]").click()'); await W(200); r = await E(D + '.G().keep'); ok('"Keep what it needs at the dock" sets the dock to keep 5 iron plates', r.iron_plate == 5, r);
  await E(D + '.G().store.iron_plate = 5'); await E('document.querySelector("[data-up]").click()'); await W(200); r = await E(`${D}.G().b[${D}.key(10, 6)].mk`); ok('Upgrade on the card: the Smelter is Mk II', r == 2, r);
  for (let i = 0; i < 3 && await E('!!document.querySelector("[data-card]")'); i++) { await p.keyboard.press('Escape'); await W(250); }   /* a floor popup from the test setup can take the first Escape (as in cog-turn.js) */ r = await E('({card:!!document.querySelector("[data-card]"), game:!!document.querySelector("[aria-label=\'Cog Hollow\']")})'); ok('Escape closes the card first, the game stays open', !r.card && r.game, r);
  // a filter splitter placed: its card opens to pick items
  await p.keyboard.press('9'); await W(100); await tapCell(12, 8); await W(300); r = await E('(()=>{ const c = document.querySelector("[data-card]"); return c && c.dataset.card; })()'); ok('placing a Filter Splitter opens its card to pick items', r == 'filt', r);
  await E('document.querySelector("[data-pick=gear]").click()'); await W(150); r = await E(`${D}.G().b[${D}.key(12, 8)].f`); ok('tapping the gear icon sets it to send gears left', JSON.stringify(r) == '["gear"]', r);
  if (phone) { r = await E('(()=>{ const c = document.querySelector("[data-card]").getBoundingClientRect(); return {l:c.left, r:c.right, w:innerWidth}; })()'); ok('the card fits on the phone screen', r.l >= 0 && r.r <= r.w, r); }
  await E('document.querySelector("[data-card-close]").click()'); await W(150);
  // the quest line
  await E(`${D}.set({goal:8, q:0})`); await W(600); r = await E(`${D}.G().q`); ok('with the goals done, Tilda\'s quest 1 (a Mk II machine) completes at once', r == 1, r);
  await p.keyboard.press('i'); await W(100); await tapCell(12, 8); await W(200); r = await E('(()=>{ const c = document.querySelector("[data-card]"); return c && c.dataset.card; })()'); ok('Look (I) then a tap opens a card without building anything', r == 'filt', r);
  ok('no page errors', !errs.some(e => /pageerror/i.test(e)), errs.filter(e => /pageerror/i.test(e)));
  await b.close(); };
(async () => { await run({width:1366, height:820}); await run({width:390, height:844}, true); })();
