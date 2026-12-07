// Wilderland Arcade · ACHIEVEMENTS: tiers 6 and 7, three new secrets, an admin test row (achievements-tiers7.js, build 25i).
// Plan: specs/achievements-tiers-secrets.md (Jonah, Dec 7: "I dunno just do it"). EVERY name and number here is a proposal he may change.
// The five old tiers, their rewards and every goal already in use are NOT touched: this file only ADDS. A save keeps every tier it has (p.at is a count per family).
// Loaded right after achievements.js (CORE list in the main file). Hooks: A._add (one line in achievements.js), WLA7.finish (one line where a game ends), admin (one field in the mount call).
(() => {
  const A = window.WLA; if (!A || A._t7) return; A._t7 = 1;
  A.TIERS.push({n:'Obsidian', c:'#7a5cff', g:'linear-gradient(145deg,#b9a8ff,#2a2140 45%,#121313 70%,#7a5cff)'}, {n:'Aurora', c:'#2fbf8f', g:'linear-gradient(145deg,#b8ffd9,#5fe0a8 35%,#64CDF5 65%,#EA55AB)'});
  const X_TIX = [250000, 1000000], X_CAP = [.08, .12], X_BONUS = [.03, .05];   // tier 6, tier 7
  const nice = x => { x = Number(x); if (x !== x) return 0; if (!(x < 1e300)) return 1e300; if (x < 100) return Math.round(x); const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.min(1e300, Math.round(x/p)*p); };
  const up = v => { if (v < 20) return Math.ceil(v); const m = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.ceil(v/m - 1e-9)*m; };
  // Only counters that can keep growing get the new tiers. Families that count things that exist (levels, prizes, regions, songs...) stay at five: listed in MORNING-REPORT 138.
  const OPEN = new Set('bossKills pongShutout memPerfect whackKing whackCombo minesHard c4Boss tdWave tdPerfect stackLines rootPulled rootHeight spaceWave spaceBoss rootBoss mineGolem tdBoss mineDepth mineChests snowWave snowBoss snowPerfect snowFeed evSeen snowRaids snowLoki snowGuard snowBuild eduRight eduStreak learnTix traceRound rebirths mult expansions capsules earned plays hard login daily critters jackpots tttStreak'.split(' '));
  const QUIET = {early:1, fullCircle:1, photo:1};   // the new secrets: a title only, no tickets
  const sm = (s, k) => ((s.stats || {}).sum || {})[k] || 0;
  const init0 = A.init; A.init = ctx => { const had = A.list().length; init0(ctx); if (had) return;
    A.list().forEach(f => { if (f.goals.length != 5 || f.secret) return; const score = /_score$/.test(f.id); if (!(OPEN.has(f.id) || score || /_plays$/.test(f.id))) return; const g = f.goals, r = score ? 1.5 : Math.max(1.5, Math.min(5, g[4]/Math.max(1, g[3]))), a = up(g[4]*r), b = up(a*r); if (a > g[4] && b > a) f.goals.push(a, b); });
    if (A._add) { const Z = (id, e, name, desc, hint, k, title) => A._add(id, 'Secret', e, name, () => desc, s => sm(s, k), [1], {secret:true, hint, titles:{0:title}});
      Z('early', '✦', 'Early Bird', 'Finish a game between 5 and 7 in the morning', 'The arcade is quiet before breakfast.', 'early', 'Early Bird');
      Z('fullCircle', '◆', 'Full Circle', 'Play every cabinet on the floor in one day', 'Say hello to everyone.', 'fullCircle', 'Regular');
      Z('photo', '◇', 'Photo Finish', 'Beat your own best score on a cabinet by exactly 1', 'Just barely counts.', 'photo', 'By a Whisker'); } };
  const tix0 = A.tixReward; A.tixReward = (P, t) => { if (t < 5) return tix0(P, t); const W = window.WLP, m = W ? Math.max(1, W.globalMult(P)) : 1, need = W ? W.rebirthNeed(P) : 1e7; return Math.max(25, nice(Math.min(X_TIX[t - 5]*m, need*X_CAP[t - 5]))); };
  const bon0 = A.bonusAt; A.bonusAt = (f, t) => t < 5 ? bon0(f, t) : (f.goals.length >= 4 ? X_BONUS[t - 5] || 0 : 0);
  const ev0 = A.eval; A.eval = P => { const r = ev0(P), keep = [], quiet = []; r.newly.forEach(x => (QUIET[x.id] ? quiet : keep).push(x)); if (quiet.length) { try { A.queue && A.queue(quiet, P); } catch (e) {} } return {at:r.at, newly:keep}; };
  const rt0 = A.rewardText; A.rewardText = (P, f, t) => QUIET[f.id] ? ['Title “' + ((f.titles || {})[t] || '') + '”'] : rt0(P, f, t);
  // ---- where a game ends (main file): sum is the stats.sum copy being built, prev the best BEFORE this game ----
  window.WLA7 = {X_TIX, X_CAP, X_BONUS, OPEN, QUIET, finish:(sum, id, score, prev, ids, now) => { try { const d = now || new Date(), h = d.getHours(); if (h >= 5 && h < 7) sum.early = (sum.early || 0) + 1; if (prev > 0 && score === prev + 1) sum.photo = (sum.photo || 0) + 1;
      const day = d.getFullYear()*10000 + (d.getMonth() + 1)*100 + d.getDate(), i = ids.indexOf(id); if (sum.fcDay !== day) { sum.fcDay = day; sum.fcMask = 0; } if (i >= 0 && i < 50) { sum.fcMask = (sum.fcMask || 0) + ((Math.floor((sum.fcMask || 0)/Math.pow(2, i)) % 2) ? 0 : Math.pow(2, i)); if (sum.fcMask >= Math.pow(2, Math.min(50, ids.length)) - 1) sum.fullCircle = 1; } } catch (e) {} }};
  // ---- admins only: one row on the Achievements page to grant a tier for testing (it can only raise a tier, never lower one) ----
  const mount0 = A.mount; A.mount = (root, api) => { const off = mount0(root, api); if (!(api.admin && api.admin())) return off;
    const box = document.createElement('div'); box.className = 'wla-admin7'; box.style.cssText = 'margin:0 0 10px;padding:10px 12px;border:2px dashed #AB2372;border-radius:12px;background:#fff;font:700 12px "Uncut Sans",system-ui,sans-serif;color:#121313;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
    const lab = document.createElement('span'); lab.textContent = 'ADMIN · grant a tier (testing)'; const fs = document.createElement('select'), ts = document.createElement('select'), go = document.createElement('button');
    A.list().forEach(f => { const o = document.createElement('option'); o.value = f.id; o.textContent = f.name + ' (' + f.goals.length + ')'; fs.appendChild(o); });
    const fill = () => { const f = A.fam(fs.value); ts.innerHTML = ''; f.goals.forEach((_, k) => { const o = document.createElement('option'); o.value = k + 1; o.textContent = (f.goals.length > 1 ? A.TIERS[k].n : 'Unlocked'); ts.appendChild(o); }); ts.value = f.goals.length; }; fs.onchange = fill; fill();
    go.textContent = 'Grant'; go.style.cssText = 'border:0;border-radius:999px;padding:7px 14px;background:#AB2372;color:#fff;font:inherit;cursor:pointer';
    go.onclick = () => { const P = api.P(), at = {...(P.at || {})}, t = Math.max(at[fs.value] | 0, +ts.value | 0); at[fs.value] = t; api.setP({at}); lab.textContent = 'ADMIN · granted: ' + A.fam(fs.value).name + ' tier ' + t; };
    box.append(lab, fs, ts, go); root.insertBefore(box, root.firstChild); return () => { try { box.remove(); } catch (e) {} off && off(); }; };
})();
