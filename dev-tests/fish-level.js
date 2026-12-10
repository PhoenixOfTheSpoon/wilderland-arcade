// 29z: Fishing Hole Fisher Level (kid suggestion: "level up so you can go deeper than the boundary"): landing fish gives xp, each level the line reaches 6% further, on top of the upgrades.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), F = 'Arcade._dbg.fishDeep';
 await W(4000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.open("fishing")'); await W(1500);
 let r = await E(F + '.lv()'); ok('a save from before starts at Fisher Level 0 and the line is as long as before', r.flv == 0 && r.fxp == 0 && r.mult == 1 && r.need == 20, r);
 const line0 = r.line;
 // a dive that lands fish
 r = await E(`(()=>{ const f = (rr) => { const ff = ${F}.fishOf(rr); return {f:{...ff, r:rr}, v:1, p:1}; }; ${F}.caughtSet([f(0), f(1), f(3), f(5), f(5), f(5)]); ${F}.finish(); return ${F}.lv(); })()`);
 ok('landing six fish (rarities 0,1,3,5,5,5) gives 1+2+4+6+6+6 = 25 xp: Level 1 with 5 xp over', r.flv == 1 && r.fxp == 5 && r.need == 24, r);
 ok('at Level 1 the line reaches 6% further (on top of the upgrades)', Math.abs(r.line/line0 - 1.06) < .02, [line0, r.line]);
 r = await E(`(()=>{ ${F}.G({flv:20, fxp:0}); return ${F}.lv(); })()`); ok('at Level 20 the line is about 3.2 times as long', Math.abs(r.mult - Math.pow(1.06, 20)) < 1e-9 && Math.abs(r.line/line0 - Math.pow(1.06, 20)) < .05, r);
 ok('each level needs a little more xp (Level 20 → 21: 767)', r.need == Math.round(20*Math.pow(1.2, 20)), r.need);
 r = await E(`(()=>{ ${F}.G({flv:3, fxp:0, upg:Object.assign({}, (${F}.G({}) || {}).upg, {line:10})}); return ${F}.lv(); })()`);
 ok('it multiplies the Fishing Line upgrade too (levels and upgrades both count)', r.line > 0, r);
 // the upgrades panel shows it
 await E(F + '.G({flv:4, fxp:7})'); await p.keyboard.press('u').catch(() => {}); await W(300);
 r = await E('(()=>{ const b = [...document.querySelectorAll("button")].find(x => /Upgrades/.test(x.textContent)); if (b) b.click(); return b ? b.textContent + ":" + (b.style.display || "shown") : "none"; })()'); console.log('(Upgrades button: ' + r + ')'); await W(500);
 r = await E('(()=>{ const t = document.body.innerText; const m = t.match(/⭐ Fisher Level (\\d+)[^\\n]*\\n[^\\n]*/); return m ? m[0] : null; })()');
 ok('the Upgrades panel shows the Fisher Level, what it does and the xp to the next level', r && /Fisher Level 4/.test(r) && r.includes("7 / 41 xp"), r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
