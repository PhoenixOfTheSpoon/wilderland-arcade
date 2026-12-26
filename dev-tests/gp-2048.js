// Games Polish, lap 1: 2048 (38p). Growth badges, merge popups, the goal moment, best tiles, the How to play card, the save after a reload.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 const seenWN = pg => pg.evaluate(() => { try { window.WLQ.whatsNew(); } catch (e) {} document.querySelectorAll('.wlq-ov .wlq-btn').forEach(x => x.click()); }); await seenWN(p);   /* 44w: the What's New window must not lie over the game */
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s + ' })()');
 const shot = process.argv[2];
 await p.evaluate(() => { localStorage.setItem('wl-2048-cfg', JSON.stringify({size:4, base:2, mode:'fast'})); });
 await p.evaluate(app+`.open('2048')`); await p.waitForTimeout(1500);
 let r = await G('return {size:g.size, base:g.base, goalV:g.goalV, n:g.tiles.length}');
 ok('opens as 4 x 4, base 2, goal 2048, two tiles', r.size == 4 && r.base == 2 && r.goalV == 2048 && r.n == 2, r);
 r = await p.evaluate(() => { const a = document.querySelector('[data-gp=help]'), row = a.parentElement.getBoundingClientRect(), bd = document.querySelector('[data-gp=area]').getBoundingClientRect(); return {rowTop:row.top, boardBottom:bd.bottom, txt:a.parentElement.textContent}; });
 ok('the bottom line sits under the board, not on it', r.rowTop >= r.boardBottom - .5 && /ARROW KEYS|SWIPE/.test(r.txt), r);
 // every tile has a drawn badge; stages climb with the number
 await G('g.set([[0,0,2],[0,1,16],[0,2,128],[0,3,512],[1,0,1024],[1,1,1024],[3,3,4]])'); await p.waitForTimeout(200);
 r = await G('return g.tiles');
 const st = Object.fromEntries(r.map(t => [t[2], t[3]]));
 ok('badge stages grow with the tile (2 -> 0, 16 -> 1, 128 -> 3, 512 -> 4, 1024 -> 5)', st[2] == 0 && st[16] == 1 && st[128] == 3 && st[512] == 4 && st[1024] == 5, st);
 r = await p.evaluate(() => { const bs = [...document.querySelectorAll('[data-gp=badge]')]; return {n:bs.length, svg:bs.every(x => !!x.querySelector('svg path, svg ellipse, svg circle')), num:bs.every(x => /^\d+$/.test(x.parentElement.querySelector('span').textContent))}; });
 ok('7 badges, each a drawn svg, the number still shows', r.n == 7 && r.svg && r.num, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:300,y:40,width:770,height:760}});
 // a small merge: popup, score, best tile
 await G('g.set([[0,0,8],[0,1,8],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(120);
 r = await p.evaluate(() => ({pop:[...document.querySelectorAll('[data-gp=pop]')].map(x => x.textContent), best:document.querySelector('[data-gp=best]').textContent}));
 const s1 = await G('return {score:g.score, tiles:g.tiles, goalDone:g.goalDone, rec:g.rec[g.recKey]}');
 ok('merging 8 + 8 shows a "+1" popup and a 16 tile', r.pop.includes('+1') && s1.tiles.some(t => t[2] == 16), {r, s1});
 ok('the best tile line shows it', /BEST TILE \d+/.test(r.best), r);
 await p.waitForTimeout(900);
 ok('popups clean themselves up', await p.evaluate(() => document.querySelectorAll('[data-gp=pop]').length) == 0);
 // the goal moment
 await G('g.set([[0,0,1024],[0,1,1024],[3,3,2]])'); const sc0 = await G('return g.score'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
 r = await G('return {score:g.score, goalDone:g.goalDone, rec:g.rec[g.recKey], over:g.over, top:g.tiles.find(t => t[2] == 2048)}');
 const ban = await p.evaluate(() => { const x = document.querySelector('[data-gp=goal]'); return x && x.textContent; });
 ok('making 2048: banner, golden pine badge (stage 6), record marked, game goes on', r.goalDone && r.top && r.top[3] == 6 && r.rec.t == 2048 && r.rec.g == 1 && !r.over && /GOAL TILE 2048/.test(ban || ''), {r, ban});
 ok('the score rule is unchanged (2048 merge = +204.8, floored on the HUD)', Math.abs(r.score - sc0 - 204.8) < 1e-6, {sc0, s:r.score});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:300,y:40,width:770,height:760}});
 await G('g.set([[0,0,2048],[0,1,2048],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
 ok('a second goal-size merge does not celebrate again (one banner at most)', await p.evaluate(() => document.querySelectorAll('[data-gp=goal]').length) <= 1 && (await G('return g.rec[g.recKey].t')) == 4096);
 // the help card
 await p.click('[data-gp=help]'); await p.waitForTimeout(200);
 r = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); return c && {txt:c.textContent, cell:c.querySelector('[data-rec="4x2"]').textContent, gold:!!c.querySelector('[data-rec="4x2"] svg'), empty:c.querySelector('[data-rec="6x5"]').textContent, emoji:/\p{Extended_Pictographic}/u.test(c.textContent)}; });
  const fit = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]').firstChild; return {sh:c.scrollHeight, ch:c.clientHeight}; }); ok('the whole card fits without scrolling', fit.sh <= fit.ch + 1, fit);
 ok('How to play opens with the rules and the records grid', r && /How to play/.test(r.txt) && /Merge\./.test(r.txt) && r.cell == '4096' && r.gold && r.empty == '-' && !r.emoji, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:300,y:40,width:770,height:760}});
 const before = JSON.stringify(await G('return g.tiles')); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
 ok('arrow keys do nothing under the card', JSON.stringify(await G('return g.tiles')) == before);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 r = {card:await p.evaluate(() => !!document.querySelector('[data-gp=card]')), game:await p.evaluate(app+'.state.game')};
 ok('Escape closes the card first and the game stays open', !r.card && r.game == '2048', r);
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
 ok('after the card the board moves again', JSON.stringify(await G('return g.tiles')) != before);
 // save and reload: board and records both come back
 const tilesB = await G('return {score:g.score, t:g.tiles.map(t => t[2]).sort((a,b)=>a-b)}');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 const savedOld = await p.evaluate(`JSON.stringify((${app}.P.saves||{})['2048'])`);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500); await seenWN(p);
 await p.evaluate(app+`.open('2048')`); await p.waitForTimeout(1500);
 for (let i=0;i<4;i++){ const hasRes = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await p.waitForTimeout(300); }
 await p.waitForTimeout(1200);
 r = await G('return {score:g.score, t:g.tiles.map(t => t[2]).sort((a,b)=>a-b), goalDone:g.goalDone, rec:g.rec, st:g.tiles.every(t => t[3] != null)}');
 console.log('   saved snapshot:', savedOld && savedOld.slice(0,120));
 ok('after a reload the saved board comes back with its score and badges', JSON.stringify(r.t) == JSON.stringify(tilesB.t) && Math.floor(r.score) == Math.floor(tilesB.score) && r.st, {r, tilesB});
 ok('after a reload the records are still there and the goal does not celebrate again', r.rec['4x2'] && r.rec['4x2'].t == 4096 && r.rec['4x2'].g == 1 && r.goalDone && !(await p.evaluate(() => document.querySelector('[data-gp=goal]'))), r);
 // an old-format snapshot (no new fields) and an unreadable record file
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 await p.evaluate(() => { localStorage.setItem('wl-2048-rec', '{not json'); });
 await p.evaluate(app+`.open('2048')`); await p.waitForTimeout(1500);
 await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) x.click(); }); await p.waitForTimeout(800);
 await G('g.set([[0,0,4],[0,1,4],[3,3,2]])'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
 ok('an unreadable record file is left alone, never written over', await p.evaluate(() => localStorage.getItem('wl-2048-rec')) == '{not json');
 // another board has its own record and goal; base 3 badge stages
 await p.evaluate(() => { localStorage.removeItem('wl-2048-rec'); });
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); await p.evaluate(app+`.open('2048')`); await p.waitForTimeout(1300);
 await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => q.textContent == '3s'); x.click(); if (document.querySelector('[data-gp=note]')) x.click(); }); await p.waitForTimeout(300);
 await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => q.textContent == '6' ); x.click(); if (document.querySelector('[data-gp=note]')) x.click(); }); await p.waitForTimeout(300);
 r = await G('return {size:g.size, base:g.base, goalV:g.goalV, key:g.recKey, n:g.tiles.length}');
 ok('6 x 6 base 3: goal 2187, its own record key', r.size == 6 && r.base == 3 && r.goalV == 2187 && r.key == '6x3' && r.n == 3, r);
 await G('g.set([[0,0,729],[0,1,729],[5,5,3]])'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250);
 r = await G('return {rec:g.rec, goalDone:g.goalDone, top:g.tiles.find(t => t[2] == 2187)}');
 ok('base 3 goal tile 2187 gets the golden pine and its own record', r.goalDone && r.top && r.top[3] == 6 && r.rec['6x3'].g == 1 && !(r.rec['4x2']||{}).g, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:300,y:40,width:770,height:760}});
 // a phone with touch: the line says SWIPE, the card opens by tap and fits the screen, a swipe moves the board
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p; await seenWN(q);
   await q.evaluate(ph.app+`.open('2048')`); await q.waitForTimeout(1800);
   const GQ = s2 => q.evaluate('(()=>{ const g = window.Arcade._dbg.g2048(); ' + s2 + ' })()');
   let t = await q.evaluate(() => { const h = document.querySelector('[data-gp=help]'), r = h.getBoundingClientRect(); return {txt:h.parentElement.textContent, x:r.left + r.width/2, y:r.top + r.height/2, vis:r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.width > 0}; });
   ok('phone: the bottom line says SWIPE and the How to play button is on screen', /SWIPE/.test(t.txt) && t.vis, t);
   await GQ('g.set([[0,0,2],[0,1,2],[3,3,4]])');
   const ar = await q.evaluate(() => { const r = document.querySelector('[data-gp=area]').getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2, w:r.width}; });
   await q.evaluate(({x, y, w}) => { const el = document.elementFromPoint(x, y); const T = (tx, ty) => new Touch({identifier:1, target:el, clientX:tx, clientY:ty}); el.dispatchEvent(new TouchEvent('touchstart', {bubbles:true, touches:[T(x + w*.3, y)], changedTouches:[T(x + w*.3, y)]})); el.dispatchEvent(new TouchEvent('touchend', {bubbles:true, touches:[], changedTouches:[T(x - w*.3, y)]})); }, ar); await q.waitForTimeout(500);
   t = await GQ('return g.tiles'); ok('phone: a swipe left merges 2 + 2', t.some(x => x[2] == 4 && x[0] == 0 && x[1] == 0), t);
   await q.tap('[data-gp=help]'); await q.waitForTimeout(300);
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const r = c.firstChild.getBoundingClientRect(), k = c.querySelector('[data-gp=ok]').getBoundingClientRect(); return {l:r.left, r:r.right, w:innerWidth, okVis:k.bottom <= innerHeight && k.top >= 0, sh:c.firstChild.scrollHeight, ch:c.firstChild.clientHeight}; });
   ok('phone: the card opens, fits the width, Got it is reachable', t && t.l >= -1 && t.r <= t.w + 1 && t.okVis && t.sh <= t.ch + 1, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
   await q.tap('[data-gp=ok]'); await q.waitForTimeout(200); ok('phone: Got it closes the card', !(await q.evaluate(() => document.querySelector('[data-gp=card]'))));
   const e3 = ph.errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e)); ok('phone: no page errors', e3.length == 0, e3.slice(0,5)); await ph.b.close(); }
 const e2 = errs.filter(e => !/Failed to load resource|ERR_|net::/.test(e));
 ok('no page errors', e2.length == 0, e2.slice(0,5));
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();
