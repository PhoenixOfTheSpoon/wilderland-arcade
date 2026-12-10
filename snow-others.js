// Wilderland Arcade · build 31j · SNOW KINGDOM TOGETHER (Jonah: "make it so you can see each other in snowball showdown", "see them and throw snowballs").
// Other signed-in players walking the open Snow Kingdom show up as small round friends with their name, where they really are
// (each player sends their spot at most once every 2 seconds; the rules allow no faster). Click or tap another player to throw a
// harmless snowball at them: a splat and a "got you" message, nothing lost, nobody scores. At most 3 hits a minute reach you.
// Only in the open world (not raids, realms or inside buildings), never in admin mode. A small "Others" switch turns all of it off
// (and stops sending your spot). Rules: snowLive/{uid}, snowHits/{id} (published by Jonah, Dec 10). Hooks in snow-world.js: tick, drawWorld, hitAt.
(() => {
  const A = window.Arcade = window.Arcade || {games:{}}, INK = '#221E1F', C = () => window.WLCloud && window.WLCloud.snowLive;
  const KEY = 'wl-snow-others', on = () => { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } };
  const rows = new Map(), splats = [], fly = [];
  let offL = null, offH = null, lastTick = 0, sendT = 0, hitT = 0, gotT = [], area = '', me = {x:0, y:0}, btn = null, say = null;
  const hue = s => { let h = 0; for (const ch of String(s)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return h; };
  const COLS = ['#E4572E', '#64CDF5', '#D5F367', '#F9BF01', '#EA55AB', '#9B6AD8', '#7FA88B', '#ff8a3c'];
  const admin = () => { try { const s = A._appState && A._appState(); return !!(s && s.admin); } catch (e) { return false; } };
  const start = () => { const c = C(); if (!c || offL) return; try { offL = c.listen(list => { if (!list) return; const now = Date.now(), mine = c.me();
        const seen = new Set(); list.forEach(r => { if (r.uid == mine || now - r.at > 15000) return; seen.add(r.uid); const o = rows.get(r.uid);
          if (o) { o.px = o.sx; o.py = o.sy; o.x = r.x; o.y = r.y; o.a = r.a; o.u = r.u; o.at = r.at; o.k = 0; } else rows.set(r.uid, {...r, sx:r.x, sy:r.y, px:r.x, py:r.y, k:1}); });
        for (const k of [...rows.keys()]) if (!seen.has(k)) rows.delete(k); }); } catch (e) { offL = null; }
    try { offH = c.hits(list => { (list || []).forEach(h => { c.clearHit(h.id); const now = Date.now(); gotT = gotT.filter(x => now - x < 60000); if (gotT.length >= 3) return; gotT.push(now);
        splats.push({x:me.x, y:me.y - 20, t:0, me:1}); if (say) say((h.u || 'Someone') + ' got you with a snowball!', 2.2); if (A.sfx) A.sfx('blip'); }); }); } catch (e) { offH = null; } };
  const stop = () => { try { offL && offL(); } catch (e) {} try { offH && offH(); } catch (e) {} offL = offH = null; rows.clear(); const c = C(); if (c) c.off(); if (btn) { btn.remove(); btn = null; } };
  const button = () => { if (btn) return; btn = document.createElement('button'); btn.className = 'wl-snow-others';
    btn.style.cssText = 'position:fixed;right:14px;top:232px;z-index:2147482500;border:2px solid ' + INK + ';border-radius:999px;padding:5px 12px;font:800 12px "Uncut Sans",system-ui,sans-serif;cursor:pointer';
    const paint = () => { btn.textContent = 'Other players: ' + (on() ? 'ON' : 'OFF'); btn.style.background = on() ? '#D5F367' : '#fff'; btn.style.color = INK; };
    btn.onclick = e => { e.stopPropagation(); try { localStorage.setItem(KEY, on() ? '0' : '1'); } catch (x) {} if (!on()) { const c = C(); rows.clear(); if (c) c.off(); } paint(); }; paint(); document.body.appendChild(btn); };
  // called by snow-world.js every frame: ctx = {x, y, area, name, say}
  const tick = (dt, ctx) => { lastTick = Date.now(); say = ctx.say || say; me = {x:ctx.x, y:ctx.y}; area = ctx.area || ''; const c = C();
    if (!c || !c.me() || admin()) { if (offL) stop(); return; } button(); if (!on()) return; start();
    for (const o of rows.values()) { o.k = Math.min(1, o.k + dt/2); o.sx = o.px + (o.x - o.px)*o.k; o.sy = o.py + (o.y - o.py)*o.k; }   // glide over the 2 seconds between updates
    sendT -= dt; if (sendT <= 0 && area == 'world') { sendT = 2.2; c.set({u:ctx.name || A.username || 'player', x:ctx.x, y:ctx.y, a:'world'}).catch(() => {}); }
    for (const s of splats) s.t += dt; while (splats.length && splats[0].t > 1.2) splats.shift();
    for (const f of fly) f.t += dt*2.5; while (fly.length && fly[0].t >= 1) { const f = fly.shift(); splats.push({x:f.x1, y:f.y1, t:0}); } };
  setInterval(() => { if (offL && Date.now() - lastTick > 5000) stop(); }, 2000);   // left the Kingdom: stop listening, remove my spot
  // throwing: a click within reach of another player sends them a snowball (at most one every 1.5 s)
  const hitAt = (wx, wy) => { const c = C(); if (!c || !on() || area != 'world' || admin()) return false; const now = Date.now(); if (now - hitT < 1500) return false;
    let best = null, bd = 34; for (const [uid, o] of rows) { if (o.a != 'world') continue; const d = Math.hypot(o.sx - wx, o.sy - 16 - wy); if (d < bd) { bd = d; best = [uid, o]; } }
    if (!best) return false; hitT = now; fly.push({x0:me.x, y0:me.y - 20, x1:best[1].sx, y1:best[1].sy - 20, t:0}); c.hit(best[0], A.username || 'player').catch(() => {}); if (A.sfx) A.sfx('point'); return true; };
  // drawn in world space by snow-world.js (inside its camera transform)
  const drawWorld = (g, t, onScreen) => { if (!on() || area != 'world') return; const now = Date.now();
    for (const [uid, o] of rows) { if (o.a != 'world' || now - o.at > 15000 || (onScreen && !onScreen(o.sx, o.sy))) continue; const x = o.sx, y = o.sy, col = COLS[hue(o.u) % COLS.length], bob = Math.sin(t*6 + hue(uid))*1.5;
      g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y + 4, 12, 4, 0, 0, Math.PI*2); g.fill();
      g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = '#FBF7EE'; g.beginPath(); g.arc(x, y - 14 + bob, 13, 0, Math.PI*2); g.fill(); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(x, y - 14 + bob, 13, .3, 2.8); g.fill();
      g.fillStyle = col; g.beginPath(); g.arc(x, y - 24 + bob, 11, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(x - 12, y - 8 + bob, 24, 5); g.strokeRect(x - 12, y - 8 + bob, 24, 5);   // hat and scarf
      g.fillStyle = INK; g.beginPath(); g.arc(x - 4, y - 15 + bob, 1.8, 0, Math.PI*2); g.arc(x + 4, y - 15 + bob, 1.8, 0, Math.PI*2); g.fill(); g.fillRect(x - 3, y - 11 + bob, 6, 1.5);
      g.font = '800 11px "Uncut Sans",system-ui,sans-serif'; g.textAlign = 'center'; const w = g.measureText(o.u).width + 10; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - w/2, y - 50 + bob, w, 15); g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(x - w/2, y - 50 + bob, w, 15); g.fillStyle = INK; g.fillText(o.u, x, y - 39 + bob); }
    for (const f of fly) { const k = f.t, x = f.x0 + (f.x1 - f.x0)*k, y = f.y0 + (f.y1 - f.y0)*k - Math.sin(k*Math.PI)*30; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 5, 0, Math.PI*2); g.fill(); g.stroke(); }
    for (const s of splats) { const k = s.t/1.2, x = s.me ? me.x : s.x, y = s.me ? me.y - 20 : s.y; g.globalAlpha = 1 - k; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const a = i/6*Math.PI*2, r = 6 + 16*k; g.beginPath(); g.arc(x + Math.cos(a)*r, y + Math.sin(a)*r, 4*(1 - k) + 1, 0, Math.PI*2); g.fill(); g.stroke(); } g.globalAlpha = 1; } };
  A.snowOthers = {tick, drawWorld, hitAt, stop, _dbg:{rows, splats, fly, on, area:() => area}};
})();
