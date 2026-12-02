// 23b: admin blocks for games/parts + instant maintenance on reload (from the localStorage mirror)
const { chromium } = require('playwright');
const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
const app = `(()=>{ const el = document.querySelector('header'); const k = Object.keys(el).find(k=>k.startsWith('__reactFiber')); let f = el[k]; while (f && !(f.stateNode && f.stateNode.logic && f.stateNode.logic.logAct)) f = f.return; return f.stateNode.logic; })()`;
(async () => { const b = await chromium.launch(), ctx = await b.newContext(); await ctx.route(/gstatic\.com|googleapis\.com/, r => r.abort());
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('t-pre')) { sessionStorage.setItem('t-pre', '1'); localStorage.setItem('wl-blocks', JSON.stringify({g:['snake'], p:['chat', 'prizes']})); localStorage.setItem('wl-down', JSON.stringify({until:Date.now() + 60000, msg:'test'})); } });
  const p = await ctx.newPage(); const t0 = Date.now();
  await p.goto('http://localhost:8770/Wilderland%20Arcade.dc.html'); await p.waitForFunction(() => document.querySelector('header'), null, {timeout:20000});
  let r = await p.evaluate(`(${app}).state.downUntil > Date.now()`); ok('maintenance applied straight from the cache at mount', r, r);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.setState({downUntil:0}); return 1; })()`);
  await p.waitForFunction(() => window.Arcade && window.Arcade.blocks, null, {timeout:20000}); await p.waitForTimeout(800);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.open('snake'); return L.state.game; })()`); ok('blocked game does not open', !r, r);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.open('breakout'); const g = L.state.game; L.closeAll(); return g; })()`); await p.waitForTimeout(300); ok('other games still open', r == 'breakout', r);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.setState({chatOpen:true}); return new Promise(res=>setTimeout(()=>res(L.state.chatOpen), 100)); })()`); ok('blocked part (chat) does not open', !r, r);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.setState({lbOpen:true}); return new Promise(res=>setTimeout(()=>{ const v = L.state.lbOpen; L.setState({lbOpen:false}); res(v); }, 100)); })()`); ok('unblocked part (leaderboards) opens', r === true, r);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.open('breakout'); window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{blocks:{g:['breakout'], p:[]}}})); return new Promise(res=>setTimeout(()=>res([L.state.game, localStorage.getItem('wl-blocks')]), 400)); })()`);
  ok('cloud block closes a game that is being played and updates the cache', !r[0] && /breakout/.test(r[1]), r);
  r = await p.evaluate(`(()=>{ const L = ${app}; L.setState({admin:true}); L.open('breakout'); const g = L.state.game; L.closeAll(); return g; })()`); await p.waitForTimeout(300); ok('admins are never blocked', r == 'breakout', r);
  r = await p.evaluate(`(()=>{ const L = ${app}; const C0 = window.WLCloud; window.WLCloud = Object.assign({}, C0 || {}, {mod:{reports:()=>()=>{}, flags:()=>()=>{}}, mutes:()=>[], chatOff:()=>false}); window.WLMod.open(L.modApi()); const has = document.body.innerText.includes('BLOCK GAMES & PARTS') && document.body.innerText.includes('Snake'); document.querySelector('.wlm-ov') && document.querySelector('.wlm-ov').remove(); window.WLCloud = C0; return has; })()`); ok('the Moderation panel has the Block games & parts section', r, r);
  r = await p.evaluate(`(()=>{ window.dispatchEvent(new CustomEvent('wl-ctrl', {detail:{}})); return window.Arcade.blocks.all(); })()`); ok('no blocks in the cloud = nothing blocked', !r.g.length && !r.p.length, r);
  // reload: cache says snake blocked → blocked before the cloud answers
  await p.evaluate(() => localStorage.setItem('wl-blocks', JSON.stringify({g:['snake'], p:[]}))); await p.reload(); await p.waitForFunction(() => window.Arcade && window.Arcade.blocks && document.querySelector('header'), null, {timeout:20000});
  r = await p.evaluate(`(()=>{ const L = ${app}; L.open('snake'); return [L.state.game, window.Arcade.blocks.game('snake')]; })()`); ok('after a reload the block is there instantly', !r[0] && r[1], r);
  await b.close(); })();
