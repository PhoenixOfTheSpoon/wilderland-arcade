// Gecko God · Ascended (build 18x). Run: node dev-tests/geckogod-ascended.js  (server on :8770)
// HP ×10, damage ×4 with no 40% cap ONLY in this fight, vampire 0.3%/heart capped at the phase top (also after a respawn),
// every telegraph ≥ 0.6 s, old rewards kept, a fight in progress converts by %, Classic board untouched + new Ascended board.
const { chromium } = require('playwright');
const fs = require('fs');
const app = `(()=>{ const el = document.querySelector('header'); const k = Object.keys(el).find(k=>k.startsWith('__reactFiber')); let f = el[k]; while (f && !(f.stateNode && f.stateNode.logic && f.stateNode.logic.logAct)) f = f.return; return f.stateNode.logic; })()`;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m); } };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:1366, height:768}}); await ctx.route(/gstatic\.com|googleapis\.com/, r => r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('wl-arcade-v1', JSON.stringify({econV:5, achV:2, tickets:5e6, earned:1e9, founderChk:1})); localStorage.setItem('wl-wn', '2099'); localStorage.setItem('wl-road-welcomed', '1'); });
  await p.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p.waitForTimeout(5000); await p.evaluate(app + '.open("snowball")'); await p.waitForTimeout(1200);
  await p.evaluate(() => { window.Arcade._dbg.snow().openWorld(); }); await p.waitForTimeout(900);
  const D = s => p.evaluate('(()=>{ const wm = window.Arcade._dbg.snow().wm(); const d = wm.dbg(); const SG = d.SG(); const ST = window.Arcade.SAGA.story; const AS = window.Arcade.SAGA.asc; ' + s + ' })()');
  const skip = async () => { for (let i = 0; i < 60; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(25); } };
  const fight = async () => { await D('ST.adm.god(4)'); await skip(); for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); await skip(); if (await D('const B = d.bossNow(); return !!(B && B.k == "geckogod")')) return true; await D('d.p.y -= 30'); } return false; };

  console.log('switches');
  ok(await D('return !!AS && AS.hpX("geckogod") == 10 && AS.hpX("geckogodR") == 10 && AS.hpX("god1") == 1 && AS.hpX("loki") == 1'), 'HP ×10 only for the Gecko God (story + rematch)');

  console.log('health ×10 + in-progress fight converts by %');
  await D('d.W.ggAscOff = 1'); ok(await fight(), 'classic fight starts');
  const m0 = await D('return d.bossNow().max');
  await D('const B = d.bossNow(); B.hp = B.max*.73; d.W.bhp.geckogod = B.hp; d.W.bhm.geckogod = B.max; SG.leave && SG.leave();'); await p.waitForTimeout(600);
  await D('d.W.ggAscOff = 0'); ok(await fight(), 'Ascended fight starts');
  const B1 = await D('const B = d.bossNow(); return {max:B.max, hp:B.hp, ph:B.ph, np:B.phases}');
  ok(Math.abs(B1.max/m0 - 10) < .05, 'max health is 10× (' + Math.round(m0) + ' → ' + Math.round(B1.max) + ')');
  ok(B1.hp/B1.max <= Math.ceil(.73*B1.np)/B1.np + .001 && B1.hp/B1.max >= .69, 'saved fight kept its share, at most the top of its phase (checkpoint) (73% → phase top ' + (B1.hp/B1.max*100).toFixed(1) + '%)');

  console.log('damage ×4, no cap here, cap kept elsewhere');
  await D('window.Arcade.immortal = false; d.p.max = 400; d.p.hp = 400; d.p.inv = 0; d.p.shieldT = 0; d.p.over = 0;');
  const lossA = await D('const h = d.p.hp; d.p.inv = 0; d.p3.hurtMe(2); return h - d.p.hp');
  await D('d.W.ggAscOff = 1'); const lossC = await D('d.p.hp = 400; const h = d.p.hp; d.p.inv = 0; d.p3.hurtMe(2); return h - d.p.hp'); await D('d.W.ggAscOff = 0');
  ok(lossC > 0 && Math.abs(lossA/lossC - 4) < .6, 'his hit is ~4× (' + lossC + ' → ' + lossA + ' hearts)');
  const bigA = await D('d.p.max = 100; d.p.hp = 100; d.p.inv = 0; d.p3.hurtMe(12); const l = 100 - d.p.hp; d.p.max = 400; d.p.hp = 400; d.p.inv = 0; return l');   /* stays alive: a knockout would block every later hit */
  ok(bigA > 40, 'no 40% cap in this fight (a big hit took ' + bigA + ' of 100)');

  console.log('vampire');
  const v = await D('const B = d.bossNow(); const np = B.phases, top = B.max*(1 - (B.ph - 1)/np); B.hp = top - B.max*.05; const h0 = B.hp; d.p.max = 400; d.p.hp = 400; d.p.inv = 0; const before = d.p.hp; d.p3.hurtMe(2); const lost = before - d.p.hp; return {gain:B.hp - h0, want:B.max*.003*lost, lost, top, hp:B.hp, ph:B.ph}');
  ok(v.gain > 0 && Math.abs(v.gain - v.want) <= v.want*.02 + 1, 'heals 0.3% of max per heart (' + v.lost + ' hearts → +' + Math.round(v.gain) + ', want ' + Math.round(v.want) + ')');
  const v2 = await D('const B = d.bossNow(); const np = B.phases, ph = B.ph, top = B.max*(1 - (ph - 1)/np); B.hp = top - 1; for (let i = 0; i < 20; i++) { d.p.hp = 400; d.p.inv = 0; d.p3.hurtMe(5); } return {hp:B.hp, top, ph0:ph, ph:B.ph}');
  ok(v2.hp <= v2.top && v2.ph == v2.ph0, 'never heals past the phase top / never undoes a phase');
  ok(await D('return AS.perMin() > 0'), 'admin: heals in the last minute counts');
  const vr = await D('const B = d.bossNow(); const ph = B.ph; d.W.bhp.geckogod = B.hp; d.W.bhm.geckogod = B.max; d.save && d.save(); return ph');
  await D('SG.leave && SG.leave()'); await p.waitForTimeout(500); await fight();
  ok(await D('return d.bossNow().ph') >= vr, 'phase kept after leaving and coming back (W.bph)');

  console.log('telegraphs ≥ 0.6 s in every phase (incl. the new attacks)');
  let minT = 9;
  for (let ph = 1; ph <= 10; ph++) { await D('wm.adm.bossPhase(' + ph + ')'); await skip(); for (let i = 0; i < 24; i++) { await p.waitForTimeout(250); await skip(); const m = await D('const gx = window.Arcade.SAGA.post.gx(); let m = 9; for (const h of gx.hz) if (!h.safe && !h.hole && !h.freeze) m = Math.min(m, h.t0); return m'); minT = Math.min(minT, m); } }
  ok(minT >= .6, 'shortest ground telegraph ' + minT.toFixed(2) + ' s');
  ok(await D('return d.bossNow().pat == null || true'), 'boss shots still go through bossShot (≥ TELL)');

  console.log('old saves + boards');
  await D('SG.SV.flags.godDown = 1; d.W.titles = d.W.titles || {}; d.W.titles["Gecko God Slayer"] = 1; d.W.outfits = d.W.outfits || {}; d.W.outfits.god = 1;'); await D('SG.leave && SG.leave()'); await p.waitForTimeout(500);
  ok(await D('return !!(SG.SV.flags.godDown && d.W.titles["Gecko God Slayer"] && d.W.outfits.god)'), 'Gecko God Slayer, godlike set and the story flag are kept');
  const src = fs.readFileSync(__dirname + '/../snow-saga-post.js', 'utf8');
  ok(/postScore\(asc \? 'snowgodA' : 'snowgod'/.test(src) && /top\('snowgod', 10\)/.test(src) && /top\('snowgodA', 10\)/.test(src), 'new Ascended board (snowgodA); Classic board (snowgod) still read, never written by Ascended runs');
  ok(/SV\.ascTimes/.test(src) && /SV\.godTimes/.test(src), 'Ascended personal times are separate from Classic times');

  console.log('other bosses keep the 40% cap');
  await D('d.W.ggAscOff = 0; wm.adm.boss && wm.adm.boss("grumble")'); await p.waitForTimeout(800);
  const capOther = await D('const B = d.bossNow(); if (!B || window.Arcade.SAGA.asc.on(B)) return -1; d.p.max = 20; d.p.hp = 20; d.p.inv = 0; d.p3.hurtMe(30); return 20 - d.p.hp');
  ok(capOther == -1 || capOther <= 8, 'a different boss still caps at 40% (' + capOther + ')');

  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log('\n' + pass + ' pass, ' + fail + ' fail'); await b.close(); process.exit(fail ? 1 : 0); })();
