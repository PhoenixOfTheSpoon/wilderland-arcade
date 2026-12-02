// THE DEALER'S TABLE (specs/underground.md, part 7): the Shadiest Dealer's own boss fight, offered in the Den after 10 contracts won.
// It is built as a hidden one-floor raid on the raid engine (snow-raids.js): the fight uses the engine's own attack library, so every telegraph, safe gap,
// breather, projectile cap, the 40%-of-your-hearts hit cap, Fury and Threat work exactly as they do for every raid boss. Nothing here changes those numbers.
// Three phases, each with its own way to stagger him:
//   1 THE DEAL     · send his gold cards back at him (orbs) · interrupt “Stacked Deck” before he calls helpers
//   2 THE SHUFFLE  · make his ALL IN charge crash into a wall · interrupt “Full House” · the shockwave and spread-out keep you moving
//   3 THE HOUSE    · find the gap in THE RIVER · interrupt “Marked Cards” (he heals) · cards, slams and a stack-together
// It is not in the War Table and gives no raid loot: snow-dealer.js runs it like a one-boss rush and pays at the end.
(() => { const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2, INK = '#221E1F';
  if (!A.RAIDS || !A.RAIDS.KIT) return;   /* the raid season is not loaded */
  const base = A.RAIDS.RAIDS.find(q => q.id == 'vault') || A.RAIDS.RAIDS[0];
  const R = {...base, id:'dealer', n:'The Dealer’s Table', e:'♠', fl:'B', names:['The Dealer’s Table'], hidden:1};
  A.RAIDS.KIT.dealer = {fin:{look:'dealer', n:'THE SHADIEST DEALER', r:34, hp:860, intro:'The Shadiest Dealer: “You want to play ME? At MY table? Sit. No. Stand. Cut the deck. There is no deck. HA!”', arena:[null, null, null],
      ph:[['orbs', 'slam', 'int:summon:Stacked Deck'], ['charge', 'ring', 'spread', 'int:nova:Full House'], ['volley', 'orbs', 'slam', 'stack', 'int:heal:Marked Cards', 'charge']],
      nm:{orbs:'FLYING ACES', slam:'THE HOUSE COMES DOWN', charge:'ALL IN', ring:'THE SHUFFLE', volley:'THE RIVER', spread:'FIFTY-TWO PICKUP', stack:'SPLIT THE POT'}},
    mini:{look:'dealer', n:'A STACK OF COATS', r:30, hp:300, intro:'…', ph:[['slam', 'ring']], nm:{}}};
  (A.RAIDS.XTRA = A.RAIDS.XTRA || []).push(R);
  // his fighting look: the same man as in the Den (too many coats, the hat, two eyes that disagree), bigger, with real cards this time
  const draw = (g, B, t, o) => { const x = B.x, y = B.y, s = B.r/22, dn = B.rd && B.rd.down > 0; g.save(); g.translate(x, y); g.scale((o && o.flip ? -1 : 1)*s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.2;
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 4, 28, 7, 0, 0, TAU); g.fill();
    for (const [w, c, dy] of [[56, '#2a2030', 0], [47, '#4a2a3a', -4], [38, '#3a3a5a', -8], [30, '#6a4a2a', -12]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-w/2, 4); g.lineTo(-w/2 + 6, -28 + dy); g.quadraticCurveTo(0, -40 + dy, w/2 - 6, -28 + dy); g.lineTo(w/2, 4); g.closePath(); g.fill(); g.stroke(); }
    const hy = -50; g.fillStyle = '#e8d8c0'; g.beginPath(); g.arc(0, hy, 14, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#1a1420'; g.beginPath(); g.ellipse(0, hy - 12, 21, 4.5, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.rect(-11, hy - 31, 22, 19); g.fill(); g.stroke(); g.fillStyle = '#b9a8ff'; g.fillRect(-11, hy - 17, 22, 3.4);
    if (dn) { g.lineWidth = 2; for (const sx of [-6, 6]) { g.beginPath(); g.moveTo(sx - 3, hy - 4); g.lineTo(sx + 3, hy + 2); g.moveTo(sx + 3, hy - 4); g.lineTo(sx - 3, hy + 2); g.stroke(); } }   /* staggered: crossed-out eyes */
    else { g.fillStyle = '#fff'; g.beginPath(); g.arc(-6, hy - 1, 5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(6.5, hy - 2, 3.3, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-6 + Math.sin(t*3)*1.6, hy - 1, 1.7, 0, TAU); g.arc(6.5, hy - 2 + Math.cos(t*5)*.9, 1.3, 0, TAU); g.fill(); }
    g.lineWidth = 1.8; g.beginPath(); g.arc(0, hy + 4, 8, .1*Math.PI, .9*Math.PI); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-5.5, hy + 8, 11, 2.6);
    for (let i = 0; i < 5; i++) { const a = -.7 + i*.35 + Math.sin(t*2 + i)*.05; g.save(); g.translate(0, -18); g.rotate(a); g.fillStyle = '#f4efe6'; g.beginPath(); g.rect(-5, -26, 10, 15); g.fill(); g.lineWidth = 1.4; g.stroke(); g.fillStyle = i % 2 ? '#c8102e' : INK; g.beginPath(); g.arc(0, -18.5, 2, 0, TAU); g.fill(); g.restore(); }   /* a fan of cards */
    g.restore(); };
  const reg = () => { if (A.RART && A.RART.BOSS) { A.RART.BOSS.dealer = draw; return true; } return false; }; if (!reg()) setTimeout(reg, 0);
  A.snowDealerTable = {R, reg, need:10};
})();
