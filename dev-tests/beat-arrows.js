// 29c: Beat Hopper is played with the arrow keys only (Jonah, Dec 9: "make beat hopper be arrow keys" → "Arrows only"). Left Down Up Right = lanes 1-4, D F J K do nothing.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.open("rhythm")'); await p.waitForTimeout(1200);
 const score = () => p.evaluate('(()=>{ const t = document.body.innerText.match(/Score ([\\d,]+)/); return t ? +t[1].replace(/,/g, "") : -1; })()');
await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400);
 const mash = async keys => { const s0 = await score(); for (let i = 0; i < 50; i++) { for (const k of keys) await p.keyboard.press(k); await p.waitForTimeout(80); } return (await score()) - s0; };
 const dfjk = await mash(['d', 'f', 'j', 'k']); ok('D F J K no longer hit notes', dfjk == 0, dfjk);
 const arr = await mash(['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight']); ok('the arrow keys hit notes', arr > 0, arr);
 ok('arrows do not scroll the page', await p.evaluate('window.scrollY') == 0);
 const tip = await p.evaluate('document.documentElement.innerHTML.includes("D F J K")'); ok('no D F J K left on the page', !tip);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();
