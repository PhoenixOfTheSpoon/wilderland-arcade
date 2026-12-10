// 31o: Cog Hollow Stage 4 in the real page: the Contracts / Research / Stats / Board buttons and cards, taking a contract, researching,
// Copy and Paste (locked until the Blueprint Table; C drag, V tap; Escape leaves Paste without closing the game), phone layout.
const L = require('./lib.js');
const run = async (vp, phone) => { const {b, p, errs, app} = await L.start({ctx:{viewport:vp}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + (phone ? '[phone] ' : '') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
  const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), D = 'WLCog._dbg';
  await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500);
  await E('document.querySelector("[data-ok]") && document.querySelector("[data-ok]").click()'); await W(200);
  const at = async (x, y) => { const r = await E(`(()=>{ const c = document.querySelector("[aria-label='Cog Hollow'] canvas").getBoundingClientRect(), K = WLCogX.K; return {x:c.left + K.ox + (${x} + .5)*K.ts, y:c.top + K.oy + (${y} + .5)*K.ts}; })()`); return r; };
  let r = await E('[...document.querySelectorAll("[data-b]")].map(x => x.dataset.b).join()'); ok('four new buttons: Contracts, Research, Stats, Board', r == 'contracts,research,stats,board', r);
  await E(`(()=>{ const d = ${D}, G = d.G(); d.set({coins:5000}); G.made.iron_plate = 5; G.made.gear = 2; G.ct = {done:0}; })()`);
  await E('document.querySelector("[data-b=contracts]").click()'); await W(300); r = await E('(()=>{ const c = document.querySelector("[data-card=contracts]"); return c && {n:c.querySelectorAll("[data-ct]").length, txt:c.innerText.slice(0, 80)}; })()'); ok('Contracts shows 3 orders and 3 daily orders, each with Take it', r && r.n == 6, r);
  await E('document.querySelector("[data-card=contracts] [data-ct]").click()'); await W(200); r = await E(`!!${D}.G().ct.active`); ok('Take it starts the contract', r, r);
  r = await E('!!document.querySelector("[data-ct-drop]")'); ok('the card shows it with a Give up button', r);
  await E(`${D}.G().rp = 10`); await E('document.querySelector("[data-b=research]").click()'); await W(200); await E('document.querySelector("[data-rs=blue]").click()'); await W(200); r = await E(`${D}.G().rsd`); ok('Research: the Blueprint Table bought with 4 points', JSON.stringify(r) == '["blue"]', r);
  await E('document.querySelector("[data-b=stats]").click()'); await W(200); r = await E('!!document.querySelector("[data-card=stats]") && /Achievements/.test(document.querySelector("[data-card=stats]").innerText)'); ok('Stats opens with the achievements list', r);
  await E('document.querySelector("[data-b=board]").click()'); await W(400); r = await E('document.querySelector("[data-card=board]").innerText.slice(0, 120)'); ok('Board opens (the best coins a minute)', /Best coins a minute/.test(r), r);
  if (phone) { r = await E('(()=>{ const c = document.querySelector("[data-card]").getBoundingClientRect(), v = document.querySelector("[data-biz]").getBoundingClientRect(); return {l:c.left, r:c.right, w:innerWidth, bb:v.bottom, br:v.right, ct:c.top}; })()'); ok('on a phone the buttons fit in one row above the card', r.br <= r.w && r.bb <= r.ct && r.l >= 0 && r.r <= r.w, r); }
  await E('document.querySelector("[data-card-close]").click()'); await W(100);
  // build a little line and copy it with the mouse
  await E(`(()=>{ const d = ${D}; d.place('belt', 4, 2, 0); d.place('smelt', 5, 2, 0); d.place('belt', 6, 2, 0); })()`);
  await p.keyboard.press('c'); await W(150); r = await E('WLCogX.K.tool'); ok('C picks Copy', r == 'copy', r);
  const a = await at(4, 2), z = await at(6, 2); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(z.x, z.y, {steps:5}); await p.mouse.up(); await W(200);
  r = await E(`({n:${D}.G().bp && ${D}.G().bp.cells.length, tool:WLCogX.K.tool})`); ok('dragging over them copies 3 buildings and switches to Paste', r.n == 3 && r.tool == 'paste', r);
  const t = await at(8, 9); await p.mouse.click(t.x, t.y); await W(200); r = await E(`(()=>{ const G = ${D}.G(), k = ${D}.key; return [G.b[k(8, 9)], G.b[k(9, 9)], G.b[k(10, 9)]].map(b => b && b.t).join(); })()`); ok('a tap stamps the copy there', r == 'belt,smelt,belt', r);
  for (let i = 0; i < 2 && await E('WLCogX.K.tool') == 'paste'; i++) { await p.keyboard.press('Escape'); await W(200); } r = await E('({tool:WLCogX.K.tool, open:!!document.querySelector("[aria-label=\'Cog Hollow\']")})'); ok('Escape leaves Paste and the game stays open', r.tool == 'belt' && r.open, r);
  ok('no page errors', !errs.some(e => /pageerror/i.test(e)), errs.filter(e => /pageerror/i.test(e)));
  await b.close(); };
(async () => { await run({width:1366, height:820}); await run({width:390, height:844}, true); })();
