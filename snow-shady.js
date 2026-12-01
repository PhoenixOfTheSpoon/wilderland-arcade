// THE SHADY DUDE: a hooded stranger who turns up somewhere in the Snow Kingdom now and then (never in camp, raids, realms or boss fights).
// Pay an insane price for a deal: 25% a permanent BLESSING, 75% a permanent CURSE. Each deal doubles his price.
// Blessings: max 3, each only once (no stacking). Curses STACK (same one again, or similar ones on the same stat), but one stat's curses stop at 50% (fizzle chance too).
// Only CURSES can be removed (you pick which), for triple what you paid, and only he can do it. Blessings are forever.
// A blessing and its opposite curse (swift/slow, rich/poor, might/weak, lungs/tired, heart/glass) are separate: both can be held, neither cancels the other out, so removing the curse leaves the full blessing. Save: W.shady {n, next, boons{blessing:{paid}, curse:{n, paid:[...]}}}.
// Numbers: A.SB.shady (snow-balance.js). Hooks in snow-world.js: maxHp, spd, give (frost), hurtMe, throwAt (dmg + fizzle), stMax.
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {};
A.snowShady = C => { const {W, p, say, save, splat, canPay, pay, costTxt} = C, SBS = (A.SB || {}).shady || {frost:50000, flakes:5e6, grow:2, removeX:3, bless:.25, every:[480, 720], stay:90};
  const S = W.shady = Object.assign({n:0, next:0, boons:{}}, W.shady || {});
  const BOONS = {   // m: stat multipliers · fizzle: chance a throw fizzles
    heart:{good:1, n:'Big Heart', d:'+25% max hearts', m:{hp:1.25}}, rich:{good:1, n:'Frost Magnet', d:'+30% Frost Crystals', m:{frost:1.3}},
    swift:{good:1, n:'Quick Paws', d:'+15% speed', m:{spd:1.15}}, might:{good:1, n:'Heavy Snow', d:'+25% snowball damage', m:{dmg:1.25}}, lungs:{good:1, n:'Deep Breath', d:'+40% stamina', m:{stam:1.4}},
    butter:{n:'Butterfingers', d:'1 in 10 throws fizzles', fizzle:.1}, poor:{n:'Leaky Pockets', d:'−20% Frost Crystals', m:{frost:.8}}, slow:{n:'Heavy Boots', d:'−12% speed', m:{spd:.88}},
    glass:{n:'Glass Bones', d:'+25% damage taken', m:{hurt:1.25}}, tired:{n:'Short Breath', d:'−30% stamina', m:{stam:.7}}, weak:{n:'Soggy Snow', d:'−15% snowball damage', m:{dmg:.85}},
    numb:{n:'Numb Toes', d:'−8% speed', m:{spd:.92}}, thin:{n:'Thin Coat', d:'+15% damage taken', m:{hurt:1.15}}, wet:{n:'Wet Mittens', d:'−10% snowball damage', m:{dmg:.9}}, holes:{n:'Holey Sack', d:'−10% Frost Crystals', m:{frost:.9}}};
  const CAPC = SBS.curseCap || .5, MAXB = SBS.maxBless || 5, has = k => !!S.boons[k], cnt = k => !S.boons[k] || !BOONS[k] ? 0 : BOONS[k].good ? 1 : S.boons[k].n | 0;
  const curseOn = st => { let cu = 1; for (const k in S.boons) { const B = BOONS[k]; if (B && !B.good && B.m && B.m[st]) cu *= Math.pow(B.m[st], cnt(k)); } return cu < 1 ? Math.max(1 - CAPC, cu) : Math.min(1 + CAPC, cu); };   // stacked curses, capped at 50%
  const m = st => { let gb = 1; for (const k in S.boons) { const B = BOONS[k]; if (B && B.good && B.m && B.m[st]) gb *= B.m[st]; } return gb*curseOn(st); };
  const fizC = () => Math.min(CAPC, Object.keys(S.boons).reduce((a, k) => a + ((BOONS[k] && BOONS[k].fizzle) || 0)*cnt(k), 0)), fizzle = () => Math.random() < fizC();
  const capped = k => { const B = BOONS[k]; if (B.fizzle) return fizC() >= CAPC - 1e-9; return Math.abs(curseOn(Object.keys(B.m)[0]) - 1) >= CAPC - 1e-9; };
  const nBless = () => Object.keys(S.boons).filter(k => BOONS[k] && BOONS[k].good).length;
  const price = () => { const x = Math.min(SBS.capX || 64, Math.pow(SBS.grow, S.n));   /* 17i: his price stops growing at ×capX */ return {frost:Math.min(1e300, Math.round(SBS.frost*x)), flakes:Math.min(1e300, Math.round(SBS.flakes*x))}; };
  for (const k in S.boons) { const b = S.boons[k]; if (BOONS[k] && !BOONS[k].good && !Array.isArray(b.paid)) S.boons[k] = {n:1, paid:[b.paid || price()]}; }   // old saves: curses become stacks
  const rmPrice = k => { const b = S.boons[k], q = (b && Array.isArray(b.paid) && b.paid[b.paid.length - 1]) || price(); return {frost:Math.round(q.frost*SBS.removeX), flakes:Math.round(q.flakes*SBS.removeX)}; };
  const rnd = (a, b) => a + Math.random()*(b - a); const allB = () => nBless() >= Math.min(MAXB, Object.keys(BOONS).filter(k => BOONS[k].good).length);   /* 17i: every blessing owned = no more deals */
  let dude = null; if (!S.next) S.next = rnd(SBS.every[0], SBS.every[1]);
  const after = () => { if (C.refreshMax) C.refreshMax(); p.hp = Math.min(p.hp, p.max); save(); };
  const roll = forced => { const good = forced != null ? !!forced : Math.random() < SBS.bless;
    const L = good ? (nBless() >= MAXB ? [] : Object.keys(BOONS).filter(k => BOONS[k].good && !has(k))) : Object.keys(BOONS).filter(k => !BOONS[k].good && !capped(k));
    if (!L.length && !good && forced == null) { const G = Object.keys(BOONS).filter(k => BOONS[k].good && !has(k)); if (G.length && nBless() < MAXB) return {good:true, k:G[Math.floor(Math.random()*G.length)]}; }   /* every curse at its limit: the roll becomes a blessing, never a wasted payment */
    return {good, k:L.length ? L[Math.floor(Math.random()*L.length)] : null}; };
  const add = (k, c) => { if (BOONS[k].good) S.boons[k] = {paid:c}; else { const b = S.boons[k] || {n:0, paid:[]}; b.n++; b.paid.push(c); S.boons[k] = b; } };
  const deal = () => { if (allB()) { say('🕶 “You’ve got every blessing I sell, pal. Nothing left to deal.”', 3); return; } const c = price(); if (!canPay(c)) { say('🕶 “No coin, no deal, pal.” You need ' + costTxt(c), 2.6); A.sfx('bad'); return; }
    pay(c); S.n++; const r = roll(), k = r.k;
    if (!k) { save(); A.sfx('bad'); say(r.good ? '🕶 “A lucky roll… but you’re blessed enough already (' + MAXB + ' max). No refunds.”' : '🕶 “Huh. You’re as cursed as it gets. Nothing happens. No refunds.”', 4); return; }
    add(k, c); const b = BOONS[k]; after();
    if (dude) splat(dude.x, dude.y - 30, 22, b.good ? '#ffe27a' : '#8a3cff');
    A.sfx(b.good ? 'win' : 'bad'); say((b.good ? '✨ BLESSING: ' : '☠ CURSE: ') + b.n + ' · ' + b.d + ' · ' + (b.good ? 'forever' : 'forever (unless you pay him triple to remove it)'), 4.5); };
  const remove = k => { if (!BOONS[k] || BOONS[k].good) return; const c = rmPrice(k); if (!canPay(c)) { say('🕶 “Removing costs triple, pal.” You need ' + costTxt(c), 2.6); A.sfx('bad'); return; }
    pay(c); const sb = S.boons[k]; sb.paid.pop(); sb.n--; if (sb.n <= 0) delete S.boons[k]; after(); A.sfx('coin'); say('🕶 “Poof. Gone. Pleasure doing business.” ' + BOONS[k].n + ' removed', 3); };
  const panel = () => C.openPanel(() => ({title:'🕶 The Shady Dude', sub:'“Psst. Wanna get lucky? 25% you get a blessing. 75%… well. Every deal is forever. Curses? I can take one off… for triple what you paid. Blessings stay put.” Blessings: ' + nBless() + '/' + MAXB + (nBless() >= MAXB ? ' (full: a lucky roll now does nothing)' : '') + ' · curses stack, but each kind stops at 50%. You have ' + A.fmt(C.PERM.frost) + ' 🔷 and ' + A.fmt(C.PERM.bank) + ' ❄',
    rows:[allB() ? {e:'✨', n:'All ' + nBless() + ' blessings are yours', d:'No more deals: nothing left to win. You can still remove curses.'} : {e:'🎲', n:'Make a deal (deal #' + (S.n + 1) + ')', d:'25% blessing · 75% curse · permanent · price doubles, up to ×' + (SBS.capX || 64), btn:'Deal · ' + costTxt(price()), ok:canPay(price()), fn:deal},
      ...Object.keys(S.boons).filter(k => BOONS[k]).map(k => { const b = BOONS[k], c = rmPrice(k); return b.good ? {e:'✨', n:'Blessing: ' + b.n, d:b.d + ' · yours forever'} : {e:'☠', n:'Curse: ' + b.n + (cnt(k) > 1 ? ' ×' + cnt(k) : ''), d:b.d + (cnt(k) > 1 ? ' each' : '') + (capped(k) ? ' · at the 50% limit' : ''), btn:'Remove one · ' + costTxt(c), ok:canPay(c), fn:() => remove(k)}; })]}));
  const spawn = () => { for (let i = 0; i < 40; i++) { const a = Math.random()*Math.PI*2, r = rnd(170, 300), x = p.x + Math.cos(a)*r, y = p.y + Math.sin(a)*r;
      if (!C.blocked(x, y, 14) && !C.inCamp(x, y)) { dude = {x, y, t:SBS.stay}; say('🕶 A shady figure is lurking nearby… (he won’t stay long)', 3.5); return true; } } return false; };
  // paid for at the Supply Post: he turns up right beside the stall (camp is fine for this one), for his usual stay
  const summonAt = (x, y) => { if (dude) return 'here'; if (C.offWorld() || C.boss()) return 'busy'; dude = {x, y, t:SBS.stay, paid:1}; say('🕶 “You called?” The shady figure is beside the Supply Post (he won’t stay long)', 3.5); return 'ok'; };
  const can = () => !C.offWorld() && !C.boss() && !C.inCamp(p.x, p.y);
  const tick = dt => { if (dude) { dude.t -= dt; if (dude.t <= 0 || C.offWorld()) { if (dude.t <= 0) say('🕶 The shady figure slips away…', 2); dude = null; S.next = rnd(SBS.every[0], SBS.every[1]); save(); } return; }
    S.next -= dt; if (S.next <= 0) { if (!can() || !spawn()) S.next = 20; } };
  const things = () => dude && !C.offWorld() ? [{x:dude.x, y:dude.y, n:'Deal', f:panel}] : [];
  const drawWorld = (g, t) => { if (!dude || C.offWorld() || !C.onScreen(dude.x, dude.y, 80)) return; const x = dude.x, y = dude.y + Math.sin(t*2)*1, INK = '#221e1f', al = Math.min(1, dude.t/2, (SBS.stay - dude.t)*2 + .2);
    g.save(); g.globalAlpha = al; g.lineWidth = 1.8; g.strokeStyle = INK; g.lineJoin = 'round';
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 16, y - 2, 32, 5);
    g.fillStyle = '#3a2a4a'; g.beginPath(); g.moveTo(x - 9, y - 30); g.lineTo(x + 9, y - 30); g.lineTo(x + 14, y); g.lineTo(x - 14, y); g.closePath(); g.fill(); g.stroke();   // long cloak
    g.fillStyle = '#2c1f39'; g.fillRect(x - 1, y - 28, 2, 27);
    g.fillStyle = '#7a5a3a'; g.fillRect(x + 11, y - 14, 9, 10); g.strokeRect(x + 11, y - 14, 9, 10); g.fillStyle = '#e9b44c'; g.fillRect(x + 14, y - 12, 3, 2);   // the sack of goods
    g.fillStyle = '#3a2a4a'; g.fillRect(x - 10, y - 46, 20, 18); g.strokeRect(x - 10, y - 46, 20, 18);   // hood (boxy)
    g.fillStyle = '#120c18'; g.fillRect(x - 7, y - 42, 14, 12);
    const bl = (t % 4) < .12; g.fillStyle = '#ffd84a'; if (!bl) { g.fillRect(x - 5, y - 38, 3, 2); g.fillRect(x + 2, y - 38, 3, 2); }   // glowing eyes
    g.fillStyle = '#c7a26b'; g.fillRect(x - 3, y - 32, 6, 1.5);   // a grin
    g.globalAlpha = al*.9; g.font = '800 11px ' + A.font; g.textAlign = 'center'; g.fillStyle = '#e8d8ff'; g.fillText('🕶 ' + Math.ceil(dude.t) + 's', x, y - 52);
    g.restore(); };
  const adm = {camp:(x, y) => C.inCamp(x, y), summon:() => { dude = null; return spawn(); }, state:() => ({...S, here:!!dude, price:price()}), add:k => { if (!BOONS[k]) return false; add(k, price()); after(); return true; },
    remove:k => { delete S.boons[k]; after(); return true; }, clear:() => { S.boons = {}; after(); return true; }, deal:forced => { const k = roll(forced).k; if (k) { add(k, price()); S.n++; after(); } return k; }, panel, keys:() => Object.keys(BOONS)};
  return {summonAt, here:() => !!dude, summonCost:() => SBS.summon || 5000, m, fizzle, tick, things, drawWorld, adm, has, BOONS};
};
})();
