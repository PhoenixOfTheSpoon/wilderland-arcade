// 31m: Cog Hollow Stage 2 in the real page: the Factory tab appears only once a Factory machine is unlocked, F picks the Furnace, its card has the
// recipe picker (tap BRICK), the quest line names the character, new patches and the new machines draw, phone size.
const L = require('./lib.js');
const run = async (vp, phone) => { const {b, p, errs, app} = await L.start({ctx:{viewport:vp}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + (phone ? '[phone] ' : '') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
  const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), D = 'WLCog._dbg';
  await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500);
  await E('document.querySelector("[data-ok]") && document.querySelector("[data-ok]").click()'); await W(200);
  const tapCell = async (x, y) => { const r = await E(`(()=>{ const c = document.querySelector("[aria-label='Cog Hollow'] canvas").getBoundingClientRect(); return {l:c.left, t:c.top, w:c.width, h:c.height}; })()`); const ts = Math.max(18, Math.floor(Math.min(r.w/22, (r.h - 60)/13))), ox = Math.floor((r.w - 22*ts)/2); await p.mouse.click(r.l + ox + x*ts + ts/2, r.t + 56 + y*ts + ts/2); };
  const grps = () => E('[...document.querySelectorAll("[data-grp]")].map(x => x.dataset.grp).join()');
  await E(`${D}.set({goal:0, q:0, coins:5000})`); await E(`WLCog._dbg.G() && document.querySelector("[data-grp=make]").click()`); await W(150);
  let r = await grps(); await E('document.querySelector("[data-grp=adv]").click()'); await W(100); const fr = await E('[...document.querySelectorAll("[data-tool]")].map(x => x.dataset.tool).join()'); ok('before the quests the Factory tab has only the Boiler and Water Wheel (31n)', r == 'make,adv,move' && fr == 'boiler,wheel,del,look', {r, fr}); await E('document.querySelector("[data-grp=make]").click()');
  await p.keyboard.press('f'); await W(100); r = await E('[...document.querySelectorAll("[data-tool]")].map(x => x.dataset.tool).join()'); ok('F does nothing while the Furnace is locked', !/furnace/.test(r), r);
  await E(`${D}.set({goal:8, q:10})`); await W(700); await E('document.querySelector("[data-grp=make]").click()'); await W(150); r = await E('document.querySelector("[data-grp=adv]").click(), [...document.querySelectorAll("[data-tool]")].map(x => x.dataset.tool).join()'); ok('at chapter 2 the Furnace joins the Factory tab', r == 'furnace,boiler,wheel,del,look', r); await E('document.querySelector("[data-grp=make]").click()');
  await p.keyboard.press('f'); await W(150); r = await E('[...document.querySelectorAll("[data-tool]")].map(x => x.dataset.tool).join()'); ok('F picks the Furnace (and shows the Factory tab)', r == 'furnace,boiler,wheel,del,look', r);
  await tapCell(10, 6); await W(300); r = await E(`${D}.G().b[${D}.key(10, 6)]`); ok('tapping the floor builds a Furnace', r && r.t == 'furnace', r && r.t);
  await tapCell(10, 6); await W(300); r = await E('(()=>{ const c = document.querySelector("[data-card]"); return c && {t:c.dataset.card, rc:[...c.querySelectorAll("[data-rc]")].length, txt:c.innerText.slice(0, 120)}; })()'); ok('tapping it again opens its card with the recipe picker (Any, Steel, Brick)', r && r.t == 'furnace' && r.rc == 3, r);
  await E('document.querySelector("[data-rc=\'1\']").click()'); await W(150); r = await E(`${D}.G().b[${D}.key(10, 6)].rc`); ok('tapping the brick recipe sets it', r == 1, r);
  if (phone) { r = await E('(()=>{ const c = document.querySelector("[data-card]").getBoundingClientRect(); return {l:c.left, r:c.right, w:innerWidth}; })()'); ok('the card fits on the phone', r.l >= 0 && r.r <= r.w, r); }
  await E('document.querySelector("[data-card-close]").click()'); await W(100);
  r = await E('WLCogX.quest.line(WLCog._dbg.G())'); ok('the goal line is Marlo\'s chapter 2 quest', /^MARLO · FIRE AND STEEL · 11\//.test(r), r.slice(0, 50));
  if (!phone) { await E(`(()=>{ const d = ${D}, G = d.G(); d.set({goal:8, q:99, coins:1e6}); ['blend', 'lathe', 'glass', 'circuit', 'grand'].forEach((t, i) => d.place(t, 6 + 2*i, 8, 0)); d.place('gath', 16, 1, 1); for (const t of ['gath']) {} })()`); await W(900); await p.screenshot({path:'dev-tests/art/cog-stage2.png'}); }
  ok('no page errors', !errs.some(e => /pageerror/i.test(e)), errs.filter(e => /pageerror/i.test(e)));
  await b.close(); };
(async () => { await run({width:1366, height:820}); await run({width:390, height:844}, true); })();
