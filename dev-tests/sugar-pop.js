// 29x: Sugar Siege's own original pop tune "Sprinkle Pop" (sugar-pop.js): plays on the Sugar Map, the pause panel has Music on/off.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate('try { WLMusic.setOn(true); } catch (e) {}'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(3000);
 let r = await p.evaluate(() => { const P = window.WLSugar.pop, M = window.WLMusic; return {ok:P && P.ok, area:M.areas().find(a => a.id == 'ss_pop')}; });
 ok('"Sprinkle Pop" is added to the arcade\'s music (60 bars: intro, then verse, verse, chorus, verse, chorus, bridge, chorus)', r.ok && r.area && r.area.n == 'Sprinkle Pop' && r.area.bars == 4 + 8*7, r);
 r = await p.evaluate(() => { const s = window.WLSugar.pop.SONG; const bad = []; for (const k of Object.keys(s).filter(k => s[k] && s[k].mel)) { const bars = s[k].mel.split('|').map(b => b.trim().split(/\s+/)); if (bars.length != s[k].ch.split(/\s+/).length || bars.some(b => b.length != 8)) bad.push(k); } return bad; });
 ok('every bar has 8 eighth notes and one chord', !r.length, r);
 r = await p.evaluate(() => { const d = window.WLSugar._dbg(); return {scr:d.scr, mood:window.WLMusic._area().mood}; }); ok('on the Sugar Map the music is Sprinkle Pop', r.mood == 'ss_pop', r);
 r = await p.evaluate(() => { const d = window.WLSugar._dbg(); d.startLevel(1, 'normal'); return window.WLMusic._area().mood; }); ok('in a level the build tune plays as before', r == 'ss_build', r);
 r = await p.evaluate(() => { const d = window.WLSugar._dbg(); d.startWave(); d.update(.05); return window.WLMusic._area().mood; }); ok('in a wave the battle tune plays as before', r == 'ss_battle', r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(500); if (!(await p.evaluate(() => [...document.querySelectorAll('.ss-row')].some(x => /^Music/.test(x.innerText))))) { await p.keyboard.press('p'); await p.waitForTimeout(500); }
 r = await p.evaluate(() => { const row = [...document.querySelectorAll('.ss-row')].find(x => /^Music/.test(x.innerText)); return row ? row.innerText : null; }); ok('the pause panel has a Music row', r && /Turn off/.test(r), r);
 await p.evaluate(() => [...document.querySelectorAll('.ss-row')].find(x => /^Music/.test(x.innerText)).querySelector('button').click()); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({on:window.WLMusic.on(), row:([...document.querySelectorAll('.ss-row')].find(x => /^Music/.test(x.innerText)) || {}).innerText})); ok('Turn off switches the arcade music off (and the row says Turn on)', r.on === false && /Turn on/.test(r.row), r);
 await p.evaluate(() => [...document.querySelectorAll('.ss-row')].find(x => /^Music/.test(x.innerText)).querySelector('button').click()); await p.waitForTimeout(200); r = await p.evaluate(() => window.WLMusic.on()); ok('and Turn on puts it back', r === true, r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load|AudioContext/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
