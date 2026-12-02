// TALKING TO BAU BAU (specs/underground.md, part 2). Walk up to Lord Emperor Bau Bau and press - (touch: the "Talk" chip): a short menu of things to say,
// each with a few deadpan answers, and ONE blank line you can type on (60 characters at most).
// SCHOOL SAFETY: what is typed is never saved, logged, sent anywhere or shown back. It is turned into a SHA-256 hash in memory, compared with HASH, and thrown away.
// The one sentence that matters is not written here; only its hash is. Save: W.ug.asked = 1 once Bau Bau has answered it properly (part 3 picks that up).
(() => { const A = window.Arcade = window.Arcade || {}, HASH = 'c738b537628dbe83a10e731c2e5c3b07f5868ae0f11c797dc250da09a56615f6', WHO = ['Lord Emperor Bau Bau', 'bau'];
  // a small SHA-256 (so it also works where crypto.subtle is missing); input = text, output = hex
  const sha = s => { const K = [], H = [], isP = n => { for (let i = 2; i*i <= n; i++) if (n % i == 0) return false; return true; }, fr = x => ((x - Math.floor(x))*4294967296) | 0; for (let n = 2; K.length < 64; n++) if (isP(n)) { if (H.length < 8) H.push(fr(Math.sqrt(n))); K.push(fr(Math.cbrt(n))); }
    const b = Array.from(new TextEncoder().encode(s)), L = b.length*8; b.push(128); while (b.length % 64 != 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (L >>> (i*8)) & 255); const r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) { const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? (b[o + i*4] << 24) | (b[o + i*4 + 1] << 16) | (b[o + i*4 + 2] << 8) | b[o + i*4 + 3] : (w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      let [a, b2, c, d, e, f, g, h] = H; for (let i = 0; i < 64; i++) { const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b2) ^ (a & c) ^ (b2 & c))) | 0; h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b2; b2 = a; a = (t1 + t2) | 0; }
      [a, b2, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; }); }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join(''); };
  const SAY = [['How’s the kingdom?', ['Cold. Safe. Mine.', 'The kingdom is fine. I checked from this exact spot.', 'There was a problem. I looked at it. It stopped.']],
    ['Want a snack?', ['The Emperor does not want a snack. The Emperor wants YOUR snack.', 'Yes. Do not tell Mau Mau.', 'I have had four. This is not a no.']],
    ['Tell me about Mau Mau', ['Royal Guard Mau Mau guards the kingdom. And the kitchen. Mostly the kitchen.', 'He once stopped an invasion by sitting down. I have never asked how.', 'Loyal. Brave. Round.']],
    ['Any royal orders?', ['Yes. Continue.', 'More naps. Fewer stairs. That is the whole order.', 'You are already doing it. Do it harder.']],
    ['What do you do all day?', ['I rule. It looks like sitting. It is not sitting.', 'I think. Do not ask about what.', 'I was awake for some of it.']]];
  const OTHER = ['Hm.', 'The Emperor has heard you. The Emperor is unmoved.', '…Is that a snack?', 'I will think about it. I have finished thinking about it.', 'Noted. Royally.', 'Mrrp.'];
  const pick = L => L[Math.floor(Math.random()*L.length)];
  A.snowBauTalk = C => { const {W} = C; let box = null, n = 0;
    const ready = () => !!A.snowNormalGuy && A.snowNormalGuy.finds(W) >= 12 && C.castleLv() >= 12, reply = (t, done) => C.talk([[...WHO, t]], done);
    // the typed text arrives here once, is hashed, and is not kept
    const heard = typed => { const same = sha(String(typed).trim()) === HASH; typed = ''; if (!same) return reply(pick(OTHER)); if (!ready()) return reply('No... why would I?'); const U = W.ug = W.ug || {}; if (!U.asked) { U.asked = 1; C.save(); } reply('No...', () => { if (C.yes) C.yes(); }); };   /* part 3: the throne cutscene starts when this line is closed */
    const close = () => { if (box) { const i = box.querySelector('input'); if (i) i.value = ''; box.remove(); box = null; } };
    const type = () => { C.closePanel(); close(); const host = document.fullscreenElement || document.body; box = document.createElement('div'); box.className = 'wl-bautalk'; box.style.cssText = 'position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:99999;background:#14204a;border:3px solid #221E1F;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;box-shadow:0 6px 0 rgba(0,0,0,.25);max-width:92vw';
      const inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'Type here…'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocorrect', 'off'); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('aria-label', 'Say something to Bau Bau'); inp.name = 'wl-say-' + Date.now(); inp.style.cssText = 'font:800 16px ' + (A.font || 'sans-serif') + ';width:min(60vw,360px);padding:8px 10px;border-radius:10px;border:2px solid #221E1F;background:#fff;color:#221E1F';
      const mk = (t, bg, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'font:800 14px ' + (A.font || 'sans-serif') + ';padding:8px 12px;border-radius:10px;border:2px solid #221E1F;background:' + bg + ';color:#221E1F;cursor:pointer'; b.addEventListener('click', fn); return b; };
      const send = () => { const v = inp.value; inp.value = ''; close(); if (v.trim()) heard(v); };
      for (const ev of ['keydown', 'keyup', 'keypress']) inp.addEventListener(ev, e => { e.stopPropagation(); if (ev == 'keydown') { if (e.key == 'Enter') { e.preventDefault(); send(); } else if (e.key == 'Escape') { e.preventDefault(); close(); } } });
      box.append(inp, mk('Say', '#D5F367', send), mk('✕', '#fff', close)); host.appendChild(box); setTimeout(() => { try { inp.focus(); } catch (e) {} }, 30); };
    const open = () => { if (!C.near()) return false; close(); C.openPanel(() => ({title:'Talk to Bau Bau', sub:'Pick something to say to the Emperor, or use the blank line to say anything you like.', rows:[...SAY.map(([q, a]) => ({e:'·', n:q, d:'', btn:'Say', ok:true, fn:() => { C.closePanel(); reply(a[n++ % a.length]); }})), {e:'·', n:'____________', d:'A blank line. Tap it to type (60 letters at most).', btn:'Type', ok:true, fn:type}]})); return true; };
    return {open, near:() => C.near(), typing:() => !!box, close, adm:{say:t => heard(t), open, type, box:() => box, ready, asked:() => !!(W.ug && W.ug.asked), menu:() => SAY.map(q => q[0])}}; };
  A.snowBauTalk.sha = sha;
})();
