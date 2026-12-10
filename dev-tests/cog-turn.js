// Cog Hollow: Turn picks which way a tapped belt points, and the arcade's floor keys (R Rebirth Road and the rest) no longer open things hidden under the game.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:820}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), D = 'WLCog._dbg';
 await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(1500);
 await E('document.querySelector("[data-ok]") && document.querySelector("[data-ok]").click()'); await E(D + '.set({coins:500})');
 const tapCell = async (x, y) => { const r = await E(`(()=>{ const c = document.querySelector("[aria-label='Cog Hollow'] canvas").getBoundingClientRect(), bar = c; return {l:c.left, t:c.top, w:c.width}; })()`); const ts = await E(`(()=>{ const c = document.querySelector("[aria-label='Cog Hollow'] canvas"); return Math.max(18, Math.floor(Math.min(c.clientWidth/22, (c.clientHeight - 60)/13))); })()`); const ox = Math.floor((r.w - 22*ts)/2); await p.mouse.click(r.l + ox + x*ts + ts/2, r.t + 56 + y*ts + ts/2); };
 let r = await E('document.querySelector("[data-turn]").textContent'); ok('the Turn button shows which way things point', r == 'Turn (R) →', r);
 await E('document.querySelector("[data-turn]").click()'); await W(100); r = await E('document.querySelector("[data-turn]").textContent'); ok('clicking Turn turns it to down', r == 'Turn (R) ↓', r);
 await tapCell(10, 8); await W(100); r = await E(`${D}.G().b[${D}.key(10, 8)]`); ok('a tapped belt points the way Turn shows (down)', r && r.t == 'belt' && r.d == 1, r && r.d);
 await E('document.querySelector("[data-turn]").click()'); await W(100); await tapCell(10, 8); await W(100); r = await E(`${D}.G().b[${D}.key(10, 8)].d`); ok('tapping that belt again after Turn points it left', r == 2, r);
 await p.keyboard.press('r'); await W(100); r = await E('document.querySelector("[data-turn]").textContent'); ok('the R key turns too (to up)', r == 'Turn (R) ↑', r);
 await W(800); r = await E('({wlr: !!(window.WLR && WLR.isOpen()), cog: !!document.querySelector("[aria-label=\'Cog Hollow\']")})'); ok('R inside Cog Hollow does not open Rebirth Road under the game', !r.wlr && r.cog, r);
 for (const k of ['m', 'u', 'p', 't']) await p.keyboard.press(k); await W(800);
 r = await E('[...document.querySelectorAll("body *")].filter(e=>getComputedStyle(e).position=="fixed" && e.offsetWidth>300 && +getComputedStyle(e).zIndex > 1000 && !e.closest("[aria-label=\'Cog Hollow\']")).map(e=>e.className + ":" + getComputedStyle(e).zIndex)'); ok('M, U, P and T open nothing under the game', !r.some(x => /wlr|upg|shop|chat/i.test(x)), r);
 const t0 = await E(`${D}.G().coins`); await W(500); r = await E('!!document.querySelector("[aria-label=\'Cog Hollow\']")'); ok('the game keeps running', r);
 for (let i = 0; i < 3 && await E('!!document.querySelector("div[role=dialog][aria-label=\'Cog Hollow\']")'); i++) { await p.keyboard.press("Escape"); await W(400); }   /* a floor popup from the test setup can take the first Escape */
 await p.mouse.click(5, 5); await p.keyboard.press("r"); await W(800); r = await E("!!(window.WLR && WLR.isOpen())"); ok('after closing the game, R opens Rebirth Road again on the floor', r, r);
 ok('no page errors', !errs.some(e => /pageerror/i.test(e)), errs.filter(e => /pageerror/i.test(e)));
 await b.close(); })();
