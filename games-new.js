(function(){
const A = window.Arcade, C = A.C, el = A.el, {board, splash, choice, btn} = A.ui;
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const rrect = (g,x,y,w,h,r) => { g.beginPath(); if (g.roundRect) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };

// ================= WHACK-A-GOPHER (lives, levels, gopher types, abilities) =================
// 40n (Games Polish lap 1): drawn gophers, field and mallets, a How to play card, records on this device (wl-whack-rec), hit feedback,
// a loaded game stays saved until it is resumed. The rules, the points, the timings and the snapshot fields are the old ones.
// 42t (Games Polish lap 2): a pause (Enter, a round button, leaving the window), Bunny Patch (a second game with its own records), card tabs, the Carrot mallet.
// 44u (Games Polish lap 3): arrow keys and Space bonk, H / B / G on the screens, Tab inside the card, Gopher Parade (a third game: bonk in counting order, own records), the Party mallet.
// 46h (Games Polish lap 4): bronze, silver and gold medals for the four games (read from the records players already have), a Medals page, the Star mallet for 6 medal points, a medal banner in play.
// 48l (Games Polish lap 5): Leave on a paused Rush, patch, parade or dig (L), field notes wait their turn instead of replacing each other, the Daily Dig (a fifth game: one layout a day, three stars, a lamp gopher that takes two bonks).
// 50v (Games Polish lap 6): the medal line on the screens is a button (Medals page; on a dig the Daily page), days in a row for the Daily Dig (REC.dk, REC.dx), a HALF WAY note in a dig, the Lantern mallet for 3 three-star days.
A.register('whack', { mount(host, api){
  const INK = '#2b2118', PAPER = '#FBF7EE', DOT = ' \u00b7 ', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const SK = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  if (!document.getElementById('wl-gp-whack')) { const css = document.createElement('style'); css.id = 'wl-gp-whack';
    css.textContent = '.wk-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:wkBlink 3.7s step-end infinite}@keyframes wkBlink{0%{transform:scaleY(1)}94%{transform:scaleY(.15)}97%{transform:scaleY(1)}}.wk-g{transform-origin:50% 100%;animation:wkBreathe 2s ease-in-out infinite}@keyframes wkBreathe{0%,100%{scale:1 1}50%{scale:.986 1.028}}[data-fx="0"] .wk-eyes,[data-fx="0"] .wk-g{animation:none}[data-gp="wk-card"] button:focus-visible{outline:3px solid #c9543f;outline-offset:2px}';
    document.head.appendChild(css); }
  const wrap = el('div',{width:'480px',height:'480px',margin:'0 auto',position:'relative'}); wrap.dataset.gp = 'wk-wrap'; host.appendChild(wrap);
  const b = board(wrap, '#7c9a55');
  const fxOn = () => !A.lowFx;
  const TYPES = {
    normal:{pts:10,esc:1},
    gold:{pts:30,esc:0,tag:'GOLD'},
    bomb:{pts:0,esc:0,bomb:1,tag:'BOMB'},
    helmet:{pts:25,esc:1,hp:2,tag:'HELMET'},
    speedy:{pts:20,esc:1,fast:1,tag:'SPEEDY'},
    heart:{pts:5,esc:0,tag:'+LIFE'},
    ice:{pts:5,esc:0,tag:'FREEZE'},
    thief:{pts:20,esc:0,thief:1,tag:'THIEF'},
    king:{pts:150,esc:0,tag:'KING'},
    tank:{pts:0,esc:0,tag:'TANK'}, // the joke mole: level x 10 helmets, stays level x 2.5 s
    bunny:{pts:0,esc:0,tag:'FRIEND'}, // 42t: Bunny Patch only (never picked in the normal game or in Rush)
    miner:{pts:4,esc:0,hp:2,tag:'LAMP'}, // 48l: Daily Dig only (a gopher in a lamp hat: two bonks)
    party:{pts:1,esc:0,tag:''}, // 44u: Gopher Parade only (a gopher in a party hat that holds a number)
  };
  // ---- drawn art (house style: bold even dark outlines, flat muted warm colours) ----
  const FUR = {normal:'#c99a5b', gold:'#e6b84a', helmet:'#c99a5b', speedy:'#7fb3c9', thief:'#8a73a8', king:'#cfa8d8', tank:'#a9a08c', bunny:'#f6efe0', party:'#c99a5b', miner:'#b9905f'};
  const svg = (inner, vb) => '<svg viewBox="' + (vb || '0 0 64 64') + '" width="100%" height="100%" style="display:block;overflow:visible">' + inner + '</svg>';
  const HEART = '<path d="M32 58 C10 42 6 30 10 22 C14 13 26 13 32 23 C38 13 50 13 54 22 C58 30 54 42 32 58 Z" fill="#e58aa6" ' + SK + '/><path d="M17 26 C18 22 21 20 24 20" fill="none" stroke="#f8d3dc" stroke-width="3" stroke-linecap="round"/>';
  const SNOW = '<path d="M32 8 L53 20 V44 L32 56 L11 44 V20 Z" fill="#bfe3df" ' + SK + '/><path d="M32 18 V46 M20 25 L44 39 M44 25 L20 39" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>';
  const SHIELD = '<path d="M32 6 L54 14 V32 C54 46 44 54 32 60 C20 54 10 46 10 32 V14 Z" fill="#8fb7c9" ' + SK + '/><path d="M32 14 V50" fill="none" stroke="#d9eef2" stroke-width="3" stroke-linecap="round"/>';
  const QUAKE = '<path d="M4 20 H24 L18 34 L34 40 L26 58 M60 20 H40 L46 34" fill="none" ' + SK + '/><path d="M8 20 l6 -10 l6 10 M44 20 l6 -10 l6 10" fill="#c99a5b" ' + SK + '/>';
  const BOMB = '<path d="M38 16 C40 8 46 8 48 5" fill="none" ' + SK + '/><path d="M48 0 L50 4 L54 4 L51 7 L52 11 L48 9 L44 11 L45 7 L42 4 L46 4 Z" fill="#f2b23a" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round"/><rect x="26" y="14" width="12" height="9" rx="2" fill="#6b5a4a" ' + SK + '/><circle cx="32" cy="43" r="21" fill="#c9543f" ' + SK + '/><path d="M19 38 C20 31 25 27 30 26" fill="none" stroke="#f0c4b4" stroke-width="3" stroke-linecap="round"/>';
  const starD = (cx,cy,R,r) => { let d = ''; for (let n = 0; n < 10; n++) { const a = -Math.PI/2 + n*Math.PI/5, q = n % 2 ? r : R; d += (n ? 'L' : 'M') + (cx + Math.cos(a)*q).toFixed(1) + ' ' + (cy + Math.sin(a)*q).toFixed(1) + ' '; } return d + 'Z'; };   // 46h
  const MCOL = ['', '#c98a55', '#cfd5d6', '#e9b33b'];
  // 46h: a drawn medal (two ribbon tails, a bronze, silver or gold disc with an inner ring and a pale star); m 0 is its empty dashed place
  const MEDAL = (m, pale) => m ? '<path d="M19 3 H31 L28 28 H15 Z" fill="#c9543f" ' + SK + '/><path d="M33 3 H45 L49 28 H36 Z" fill="#5f86a8" ' + SK + '/><circle cx="32" cy="40" r="20" fill="' + MCOL[m] + '" ' + SK + '/><circle cx="32" cy="40" r="14" fill="none" stroke="' + INK + '" stroke-width="1.6" opacity=".5"/><path d="' + starD(32,40.5,9.5,4.2) + '" fill="#fbf3dc" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round"/>'
    : '<circle cx="32" cy="40" r="19" fill="none" stroke="' + (pale ? 'rgba(255,255,255,.6)' : '#9c8f78') + '" stroke-width="3" stroke-dasharray="6 5.9"/>';
  const MAL = {wood:['Wood','#c08a4a','yours'], pine:['Pine','#6f9a63','reach level 5'], gold:['Gold','#e9b33b','bonk a King'], carrot:['Carrot','#e58a3a','30 in a Patch'], party:['Party','#d97a8c','25 in a Parade'], star:['Star','#3f5568','6 medal points'], lantern:['Lantern','#4f7f78','3 three-star days']};
  const mallet = k => '<rect x="29" y="26" width="6" height="36" rx="2" fill="' + (k == 'carrot' ? '#6f9a63' : '#b98a4e') + '" ' + SK + '/><rect x="9" y="6" width="46" height="24" rx="7" fill="' + (MAL[k] || MAL.wood)[1] + '" ' + SK + '/>' + (k == 'party' ? '<path d="M24 8 V28 M32 8 V28 M40 8 V28" fill="none" stroke="#fbf3dc" stroke-width="4"/>' : '') + '<path d="M19 7 V29 M45 7 V29" fill="none" stroke="' + INK + '" stroke-width="2"/>' + (k == 'star' ? '<path d="' + starD(32,18,8.5,3.7) + '" fill="#f6d266" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>' : '') + (k == 'lantern' ? '<circle cx="32" cy="18" r="7.5" fill="#fff6d0" stroke="' + INK + '" stroke-width="2"/><circle cx="32" cy="18" r="3" fill="#f6d266"/>' : '');
  const STAR = '<path d="M32 4 L39 24 L60 25 L43 38 L49 59 L32 46 L15 59 L21 38 L4 25 L25 24 Z" fill="#f6d266" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>';
  const PAUSE = '<circle cx="32" cy="32" r="28" fill="#FBF7EE" ' + SK + '/><rect x="21" y="19" width="8" height="26" rx="2" fill="' + INK + '"/><rect x="35" y="19" width="8" height="26" rx="2" fill="' + INK + '"/>';
  const LOCK = '<path d="M20 30 V22 C20 6 44 6 44 22 V30" fill="none" ' + SK + '/><rect x="12" y="29" width="40" height="29" rx="6" fill="#e9b33b" ' + SK + '/><circle cx="32" cy="42" r="4" fill="' + INK + '"/><path d="M32 43 V51" fill="none" ' + SK + '/>';
  const art = (type, o) => { o = o || {};
    if (type == 'bomb') return svg(BOMB, '0 -6 64 80');
    if (type == 'heart') return svg(HEART, '0 -6 64 80');
    if (type == 'ice') return svg(SNOW, '0 -6 64 80');
    const fur = FUR[type] || FUR.normal; let s = '';
    if (type == 'bunny') s += '<path d="M13 24 C6 8 11 -5 18 -4 C25 -3 26 10 25 22 Z" fill="' + fur + '" ' + SK + '/><path d="M51 24 C58 8 53 -5 46 -4 C39 -3 38 10 39 22 Z" fill="' + fur + '" ' + SK + '/><path d="M17 17 C14 8 15 2 18 2 C21 3 21 10 20 16 Z M47 17 C50 8 49 2 46 2 C43 3 43 10 44 16 Z" fill="#f0b8c0"/>';
    else s += '<circle cx="15" cy="20" r="7" fill="' + fur + '" ' + SK + '/><circle cx="49" cy="20" r="7" fill="' + fur + '" ' + SK + '/><circle cx="15" cy="20" r="2.6" fill="#8a5a4a"/><circle cx="49" cy="20" r="2.6" fill="#8a5a4a"/>';
    s += '<path d="M9 76 V34 C9 8 55 8 55 34 V76 Z" fill="' + fur + '" ' + SK + '/><ellipse cx="32" cy="47" rx="12.5" ry="11" fill="' + (type == 'bunny' ? '#ffffff' : '#f0dfc0') + '"/>';
    if (type == 'bunny') s += '<circle cx="16.5" cy="38" r="3.4" fill="#f4c4cc"/><circle cx="47.5" cy="38" r="3.4" fill="#f4c4cc"/>';
    if (type == 'gold') s += '<path d="M15 44 l1.6 3.6 l3.6 1.6 l-3.6 1.6 l-1.6 3.6 l-1.6 -3.6 l-3.6 -1.6 l3.6 -1.6 Z M47 12 l1.3 3 l3 1.3 l-3 1.3 l-1.3 3 l-1.3 -3 l-3 -1.3 l3 -1.3 Z" fill="#fff6d0"/>';
    if (type == 'speedy') s += '<path d="M9 30 H55" fill="none" ' + SK + '/><circle cx="23.5" cy="30" r="7" fill="#e6f2f2" stroke="' + INK + '" stroke-width="2.4"/><circle cx="40.5" cy="30" r="7" fill="#e6f2f2" stroke="' + INK + '" stroke-width="2.4"/>';
    if (type == 'thief') s += '<path d="M10 25 H54 V34 C46 38 40 35 32 35 C24 35 18 38 10 34 Z" fill="#3a2f3f" stroke="' + INK + '" stroke-width="2"/><circle cx="23.5" cy="30" r="4.4" fill="#f0dfc0"/><circle cx="40.5" cy="30" r="4.4" fill="#f0dfc0"/>';
    if (o.dizzy) s += '<path d="M20 26.5 l7 7 m0 -7 l-7 7 M37 26.5 l7 7 m0 -7 l-7 7" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>';
    else { const r = type == 'thief' ? 2.2 : 3.4; s += '<g class="wk-eyes" style="animation-delay:' + (o.d || 0) + 's"><circle cx="23.5" cy="30" r="' + r + '" fill="' + INK + '"/><circle cx="40.5" cy="30" r="' + r + '" fill="' + INK + '"/>' + (type == 'thief' ? '' : '<circle cx="24.6" cy="28.8" r="1.1" fill="#fff"/><circle cx="41.6" cy="28.8" r="1.1" fill="#fff"/>') + '</g>'; }
    s += '<ellipse cx="32" cy="40" rx="4.2" ry="3" fill="' + (type == 'bunny' ? '#e58aa6' : '#6b4030') + '" stroke="' + INK + '" stroke-width="1.5"/><rect x="28" y="45" width="8" height="7" rx="1.5" fill="#fff" stroke="' + INK + '" stroke-width="1.8"/><path d="M32 45 V52" fill="none" stroke="' + INK + '" stroke-width="1.2"/>';
    if (type == 'king') s += '<path d="M17 17 L14 0 L24 8 L32 -3 L40 8 L50 0 L47 17 Z" fill="#e9b33b" ' + SK + '/><circle cx="32" cy="10" r="2.6" fill="#c9543f" stroke="' + INK + '" stroke-width="1.2"/>';
    if (type == 'helmet' && !o.cracked) s += '<path d="M8 24 C8 0 56 0 56 24 Z" fill="#8f9a96" ' + SK + '/><path d="M5 24 H59" fill="none" ' + SK + '/><path d="M18 14 C20 9 25 7 29 6" fill="none" stroke="#c9d1cd" stroke-width="3" stroke-linecap="round"/>';
    if (type == 'helmet' && o.cracked) s += '<circle cx="32" cy="9" r="5.5" fill="#e58a7a" stroke="' + INK + '" stroke-width="2"/>';
    if (type == 'tank') s += '<path d="M6 24 C6 -6 58 -6 58 24 Z" fill="#7d8a86" ' + SK + '/><path d="M9 14 H55 M14 5 H50" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M3 24 H61" fill="none" ' + SK + '/><circle cx="18" cy="19" r="1.6" fill="' + INK + '"/><circle cx="32" cy="19" r="1.6" fill="' + INK + '"/><circle cx="46" cy="19" r="1.6" fill="' + INK + '"/><path d="M18 24 l8 3 M46 24 l-8 3" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (type == 'miner') s += '<path d="M8 24 C8 1 56 1 56 24 Z" fill="#e9b33b" ' + SK + '/><path d="M4 24 H60" fill="none" ' + SK + '/><path d="M20 7 V23 M44 7 V23" fill="none" stroke="' + INK + '" stroke-width="1.8" opacity=".55"/>' + (o.cracked ? '' : '<path d="M32 -7 V-3 M19 -1 L22 3 M45 -1 L42 3" fill="none" stroke="#fff6d0" stroke-width="2.6" stroke-linecap="round"/>') + '<circle cx="32" cy="11" r="7" fill="' + (o.cracked ? '#6b5a4a' : '#fff6d0') + '" stroke="' + INK + '" stroke-width="2.6"/>' + (o.cracked ? '' : '<circle cx="32" cy="11" r="2.8" fill="#f6d266"/>');
    if (type == 'party') s += '<path d="M19 17 L32 -4 L45 17 Z" fill="#d97a8c"/><path d="M26.5 5 H37.5 M22.5 11.5 H41.5" fill="none" stroke="#fbf3dc" stroke-width="3.2"/><path d="M19 17 L32 -4 L45 17 Z" fill="none" ' + SK + '/><circle cx="32" cy="-4" r="3.6" fill="#f6d266" stroke="' + INK + '" stroke-width="2"/>';
    return svg(s, '0 -6 64 80'); };
  const ico = (inner, px) => '<span style="display:inline-block;width:' + px + 'px;height:' + px + 'px;vertical-align:-3px">' + svg(inner) + '</span>';
  const field = (pat, par, day) => { const f = el('div',{position:'absolute',inset:0,pointerEvents:'none'}); f.dataset.gp = 'wk-field';
    let t = ''; [[22,96],[448,118],[236,84],[18,300],[462,292],[150,418],[330,412],[452,440],[60,452]].forEach(([x,y]) => { t += '<path d="M' + x + ' ' + y + ' l3 -8 l3 8 l3 -7 l3 7" fill="none" stroke="#5f7d42" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'; });
    if (pat) [[240,412],[16,196],[464,202],[14,330],[466,338],[240,300],[240,192]].forEach(([x,y]) => { t += '<path d="M' + x + ' ' + y + ' l-6 -11 M' + x + ' ' + y + ' v-13 M' + x + ' ' + y + ' l6 -11" fill="none" stroke="#3f6b30" stroke-width="3" stroke-linecap="round"/><path d="M' + (x - 5) + ' ' + y + ' h10 l-5 8 Z" fill="#e58a3a" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/>'; });
    else if (day) [[16,200],[464,206],[14,338],[466,334],[240,300],[240,194],[240,412]].forEach(([x,y],n) => { if (n > 3) { t += '<ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="3.6" fill="#b9b3a2" stroke="' + INK + '" stroke-width="1.6"/>'; return; }
      t += '<path d="M' + (x - 4) + ' ' + (y - 13) + ' C' + (x - 4) + ' ' + (y - 21) + ' ' + (x + 4) + ' ' + (y - 21) + ' ' + (x + 4) + ' ' + (y - 13) + '" fill="none" stroke="' + INK + '" stroke-width="2"/><rect x="' + (x - 6) + '" y="' + (y - 11) + '" width="12" height="13" rx="2" fill="#f6d266" stroke="' + INK + '" stroke-width="2.2"/><path d="M' + (x - 8) + ' ' + (y - 12) + ' h16 M' + (x - 8) + ' ' + (y + 3) + ' h16" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/><path d="M' + x + ' ' + (y - 8) + ' v7" fill="none" stroke="#fff6d0" stroke-width="2.4" stroke-linecap="round"/>'; });
    else if (par) { const FC = ['#d97a8c','#f6d266','#8fb7c9','#e58a3a','#bfe3df'], yAt = x => { const u = (x % 240)/240, e = x >= 240 ? [76,92,72] : [72,92,76]; return (1-u)*(1-u)*e[0] + 2*u*(1-u)*e[1] + u*u*e[2]; };
      t += '<path d="M0 72 Q120 92 240 76 Q360 92 480 72" fill="none" stroke="' + INK + '" stroke-width="2.4"/>';
      for (let n = 0; n < 12; n++) { const x = 20 + n*40, y = yAt(x) - 1; t += '<path d="M' + (x - 9) + ' ' + y.toFixed(1) + ' h18 l-9 17 Z" fill="' + FC[n % 5] + '" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>'; }
      [[14,214,0],[466,196,2],[240,300,1],[16,330,3],[464,344,4],[240,196,2],[240,410,0],[12,440,1],[468,452,3]].forEach(([x,y,c],n) => { t += '<rect x="' + x + '" y="' + y + '" width="7" height="4" rx="1" transform="rotate(' + (n*37 % 90 - 45) + ' ' + x + ' ' + y + ')" fill="' + FC[c] + '" stroke="' + INK + '" stroke-width="1.2"/>'; }); }
    else [[240,410],[24,200],[458,206]].forEach(([x,y]) => { t += '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#f4ecd2" stroke="' + INK + '" stroke-width="1.4"/><circle cx="' + x + '" cy="' + y + '" r="1.2" fill="#e9b33b"/>'; });
    f.innerHTML = '<svg viewBox="0 0 480 480" width="480" height="480" style="display:block"><rect x="0" y="0" width="480" height="68" fill="#8D5B1D"/><path d="M0 22 H480 M0 45 H480" stroke="#7a4d17" stroke-width="2"/><path d="M0 68 H480" stroke="' + INK + '" stroke-width="3"/>' + t + '</svg>';
    b.appendChild(f); };
  const NEWS = {2:'NEW' + DOT + 'RED BOMBS: DO NOT BONK', 3:'NEW' + DOT + 'HELMETS TAKE TWO BONKS', 4:'NEW' + DOT + 'SPEEDY BLUE GOPHERS', 6:'NEW' + DOT + 'THIEVES STEAL POINTS IF THEY ESCAPE'};
  const ABIL = [['quake','Quake','Q / 1',QUAKE],['freeze','Freeze','W / 2',SNOW],['shield','Shield','E / 3',SHIELD]];
  // ---- records on this device (a failed read is never treated as an empty record: then nothing is written) ----
  const RK = 'wl-whack-rec'; let REC = {g:0,lv:0,sc:0,cb:0,k:0,t:0,mal:'wood'}, recBad = false;
  try { const t = localStorage.getItem(RK); if (t) { const o = JSON.parse(t); if (o && typeof o == 'object' && !Array.isArray(o)) REC = Object.assign(REC, o); else recBad = true; } } catch(e) { recBad = true; }
  const recSave = () => { if (recBad) return; try { localStorage.setItem(RK, JSON.stringify(REC)); } catch(e) {} };
  const malOpen = k => k == 'wood' || (k == 'pine' && REC.lv >= 5) || (k == 'gold' && REC.k >= 1) || (k == 'carrot' && REC.pb >= CARROT_NEED) || (k == 'party' && REC.qb >= PARTY_NEED) || (k == 'star' && mPts() >= STAR_NEED) || (k == 'lantern' && (+REC.d3 || 0) >= LANTERN_NEED);
  const malNow = () => MAL[REC.mal] && malOpen(REC.mal) ? REC.mal : 'wood';
  // ---- 46h medals: worked out each time from the records that already exist, so old bests count and no medal is stored ----
  const MED = [{k:'n', n:'Whack-a-Gopher', rec:'lv', lim:[4,7,10], lv:1}, {k:'r', n:'Rush', rec:'rb', lim:[500,1200,2000]}, {k:'p', n:'Bunny Patch', rec:'pb', lim:[20,28,34]}, {k:'q', n:'Gopher Parade', rec:'qb', lim:[15,25,35]}];
  const MN = ['', 'Bronze', 'Silver', 'Gold'], STAR_NEED = 6;
  const fmtN = n => String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+$)/g, ',');
  const tierOf = (e, v) => v >= e.lim[2] ? 3 : v >= e.lim[1] ? 2 : v >= e.lim[0] ? 1 : 0;
  const medalOf = e => recBad ? 0 : tierOf(e, +REC[e.rec] || 0);
  const mPts = () => MED.reduce((a, e) => a + medalOf(e), 0);
  const limTxt = (e, i) => e.lv ? 'level ' + e.lim[i] : fmtN(e.lim[i]) + ' points';
  const medNow = () => MED[mode == 'rush' ? 1 : mode == 'patch' ? 2 : mode == 'parade' ? 3 : 0];
  const medLine = e => { if (recBad) return ''; const m = medalOf(e); return m >= 3 ? 'You hold the Gold medal of ' + e.n + '.' : 'Next medal: ' + MN[m + 1] + ' at ' + limTxt(e, m) + '.'; };
  let newMd = null, starNew = false, medSaid = 0;
  const gotMedal = (e, tierBefore, ptsBefore) => { const m = medalOf(e); if (m <= tierBefore) return 0; newMd = {k:e.k, m};
    if (ptsBefore < STAR_NEED && mPts() >= STAR_NEED) { starNew = true; REC.mal = 'star'; }
    try { A.tone(660, .12, 'triangle', .08); A.tone(880, .2, 'triangle', .08, .13); } catch(x) {} return m; };
  const endMedLines = e => [linkLine(newMd && newMd.k == e.k ? 'New: the ' + MN[newMd.m] + ' medal of ' + e.n + '!' : medLine(e), 3), starNew ? 'New mallet: Star, for ' + STAR_NEED + ' medal points. It is in your hand.' : ''];
  let mode = 'normal', paused = false, pauseAt = 0, readyT = 0, pauseEl = null, readyEl = null;   // 42t
  const PN = 40, PATCH_NEED = 3, CARROT_NEED = 30, PMAX = 38, PAR_T = 45, PAR_NEED = 2, PARTY_NEED = 25, PAR_MAX = 7, PAR_BONUS = 2;   // 44u Gopher Parade: 45 seconds, waves of 3 up to 7, 2 more for a whole wave;   // Bunny Patch: 26 gophers (1), 4 gold (3), 10 bunnies
  // 48l Daily Dig: 45 visitors laid out by the day's date (the same holes, kinds and moments all day), three stars
  const DN = 45, DIG_NEED = 1, DPTS = {normal:1, gold:3, miner:4}, DMAX = 25 + 5*3 + 6*4, DSTAR = [Math.ceil(DMAX*.5), Math.ceil(DMAX*.75), Math.ceil(DMAX*.9)];
  const dayFmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  const dayKey = () => dayFmt(new Date());
  // 50v: days in a row. REC.dk counts the days in a row that end at REC.dd (it starts again at 1 after a missed day, by design), REC.dx is the longest and only goes up; an old record that dug yesterday counts as one day
  const LANTERN_NEED = 3, ydayOf = key => { const q = String(key).split('-').map(Number); return dayFmt(new Date(q[0], q[1] - 1, q[2] - 1)); };
  const digRow = () => { if (recBad || !REC.dd) return 0; const k = dayKey(); return REC.dd == k || REC.dd == ydayOf(k) ? Math.max(1, +REC.dk || 1) : 0; };
  const digLong = () => recBad ? 0 : Math.max(+REC.dx || 0, digRow());
  const rowTxt = () => { const n = digRow(); return 'Days in a row: ' + n + DOT + 'longest ' + digLong() + '.'; };
  const digPlan = key => { let s = 2166136261; for (let n = 0; n < key.length; n++) { s ^= key.charCodeAt(n); s = Math.imul(s, 16777619); }
    const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
    const kinds = []; for (let n = 0; n < DN; n++) kinds.push(n < 25 ? 'normal' : n < 30 ? 'gold' : n < 36 ? 'miner' : 'bunny'); for (let n = DN - 1; n > 0; n--) { const j = rnd()*(n + 1)|0, t = kinds[n]; kinds[n] = kinds[j]; kinds[j] = t; }
    const free = [0,0,0,0,0,0,0,0,0], plan = []; let t = .8;
    kinds.forEach((k, n) => { const prog = n/DN, ttl = (1.4 - .4*prog)*(k == 'miner' ? 1.6 : 1); let cand = [0,1,2,3,4,5,6,7,8].filter(h => free[h] <= t); if (!cand.length) { t = Math.min.apply(null, free); cand = [0,1,2,3,4,5,6,7,8].filter(h => free[h] <= t); }
      const h = cand[rnd()*cand.length|0]; plan.push({t:+t.toFixed(3), h, k, ttl:+ttl.toFixed(3)}); free[h] = t + ttl + .3; t += (.66 - .2*prog)*(rnd() < .22 ? .45 : 1); });
    return plan; };
  const digStars = v => v >= DSTAR[2] ? 3 : v >= DSTAR[1] ? 2 : v >= DSTAR[0] ? 1 : 0;
  const digToday = () => !recBad && REC.dd == dayKey() ? {s:+REC.ds || 0, b:+REC.db || 0} : {s:0, b:0};
  const STAR0 = '<path d="M32 4 L39 24 L60 25 L43 38 L49 59 L32 46 L15 59 L21 38 L4 25 L25 24 Z" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linejoin="round" stroke-dasharray="6 5"/>';
  const starRow = (n, px, dark) => { const r = el('div',{display:'flex',gap:'6px',justifyContent:'center',alignItems:'center'}); r.dataset.gp = 'wk-dstars'; r.dataset.n = n; for (let i = 0; i < 3; i++) { const x = el('div',{width:px + 'px',height:px + 'px',flex:'0 0 ' + px + 'px'}); x.innerHTML = svg(i < n ? STAR : dark ? STAR0.replace('rgba(255,255,255,.6)','#9c8f78') : STAR0); r.appendChild(x); } return r; };
  let leftOf = '', sureAt = 0;
  const MNAME = {rush:'Rush', patch:'Bunny Patch', parade:'Gopher Parade', daily:'Daily Dig'};
  let inRush = false, st = null, running = false, offL = null, sayTo, G = null, scr = null, scrAt = 0, scrGo = null, scrB = [], card = null, endTo = null, fresh = {};
  const R = api.resume; let pend = R && typeof R == 'object' ? R : null;   // the loaded game: kept as it is until it is resumed, or a new game has its first bonk
  const need = lv => 8 + lv*2;

  // ---- start, welcome back and end screens ----
  const closeScr = () => { if (scr) { scr.remove(); scr = null; scrGo = null; } };
  // 50v: a line of a start or end screen that is a button: it opens a page of the card (not in an end screen's first 0.7 s, not in play)
  const linkLine = (t, pg) => { if (!t) return ''; const x = el('div',{fontSize:'15px',fontWeight:500,lineHeight:'20px',maxWidth:'420px',padding:'1px 12px',border:'1.5px solid rgba(255,255,255,.55)',borderRadius:'999px',cursor:'pointer',touchAction:'manipulation'},t); x.dataset.gp = 'wk-medline'; x.dataset.pg = pg; x.setAttribute('role','button'); x.title = pg == 4 ? 'Open the Daily page' : 'Open the Medals page';
    x.addEventListener('click', e => { e.stopPropagation(); if (performance.now() < scrAt || running || card) return; A.sfx('flip'); openHelp(pg); }); return x; };
  const screen = (title, lines, btns, wait, md) => { closeScr();
    const o = el('div',{position:'absolute',inset:0,background:'rgba(1,86,64,.93)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'8px',color:'#fff',textAlign:'center',zIndex:5,padding:'0 22px',boxSizing:'border-box'}); o.dataset.gp = 'wk-scr';
    const tt = el('div',{fontSize:'32px',fontWeight:700,color:C.lime},title), hd = el('div',{display:'flex',alignItems:'center',justifyContent:'center',gap:'10px',marginBottom:'4px'});
    if (md && !recBad) { const mi = el('div',{width:'40px',height:'40px',flex:'0 0 40px'}); mi.dataset.gp = 'wk-scrmed'; mi.dataset.md = md.k; mi.dataset.m = medalOf(md); mi.innerHTML = svg(MEDAL(medalOf(md), 1)); mi.title = medalOf(md) ? MN[medalOf(md)] + ' medal' : 'No medal yet'; hd.append(mi); }   // 46h
    hd.append(tt); o.append(hd);
    lines.forEach(t => { if (t && t.nodeType) o.append(t); else if (t) o.append(el('div',{fontSize:'15px',fontWeight:500,lineHeight:'20px',maxWidth:'420px'},t)); });
    const row = el('div',{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'center',marginTop:'8px'});
    btns.forEach(([t,fn],i) => { const x = btn(t, () => { if (performance.now() < scrAt) return; fn(); }); x.dataset.gp = 'wk-b' + i;
      if (/reach level|play 3 games|play 2 patches|play a parade/.test(t)) { x.style.background = 'rgba(255,255,255,.16)'; x.style.color = 'rgba(255,255,255,.6)'; x.style.cursor = 'not-allowed'; x.dataset.locked = '1'; }
      if (/How to play/.test(t)) { x.style.background = 'rgba(255,255,255,.16)'; x.style.color = '#fff'; } row.appendChild(x); });
    o.appendChild(row); scrAt = performance.now() + (wait || 0); scrGo = btns[0][1]; scrB = btns; b.appendChild(o); scr = o; };
  const startScreen = () => screen('WHACK-A-GOPHER', ['No clock: you have lives.', 'Bonk the gophers before they duck.', 'Leave the red bombs alone.', TOUCH ? 'Tap Quake, Freeze and Shield to use them.' : 'Q, W and E fire Quake, Freeze and Shield.', TOUCH ? '' : 'Arrow keys and Space bonk too. H opens How to play.', linkLine(medLine(MED[0]), 3)], [['Start',()=>run()],rushBtn(),['How to play',()=>openHelp()],patchBtn(),parBtn(),digBtn()], 0, MED[0]);

  // ---- How to play card (Escape, Enter, Space or Got it leave it first) ----
  const closeHelp = () => { if (card) { card.remove(); card = null; } };
  let helpPage = 0;
  const openHelp = pg => { if (running) return; if (card) closeHelp(); helpPage = pg == 1 ? 1 : pg == 2 ? 2 : pg == 3 ? 3 : pg == 4 ? 4 : 0;
    const o = el('div',{position:'absolute',inset:0,background:'rgba(20,16,10,.55)',zIndex:50,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:A.font}); o.dataset.gp = 'wk-card';
    const k = el('div',{width:'464px',maxHeight:'472px',overflowY:'auto',boxSizing:'border-box',background:PAPER,color:INK,border:'3px solid ' + INK,borderRadius:'14px',padding:'8px 12px 9px',textAlign:'left'});
    const tabs = el('div',{display:'flex',gap:'6px',justifyContent:'center'});
    ['How to play','Bunny Patch','Parade','Medals','Daily'].forEach((t,i) => { const on = i == helpPage, x = el('button',{fontFamily:A.font,fontSize:'13px',lineHeight:'16px',fontWeight:700,padding:'2px 9px',whiteSpace:'nowrap',borderRadius:'999px',border:'2px solid ' + INK,background:on ? INK : '#efe6cf',color:on ? PAPER : INK,cursor:'pointer'},t);
      x.dataset.tab = i; x.dataset.on = on ? '1' : '0'; x.dataset.live = '1'; x.onclick = e => { e.stopPropagation(); if (i != helpPage) { A.sfx('flip'); openHelp(i); const nb = card && card.querySelector('[data-tab="' + i + '"]'); if (nb) nb.focus(); } }; tabs.appendChild(x); });
    k.append(tabs);
    const line = t => { const d = el('div',{fontSize:'11px',lineHeight:'14px',fontWeight:500,marginTop:'3px'},t); k.append(d); return d; };
    const okBtn = () => { const okB = el('button',{fontFamily:A.font,display:'block',margin:'4px auto 0',fontWeight:700,fontSize:'14px',padding:'6px 24px',borderRadius:'999px',border:'2px solid ' + INK,background:C.lime,color:C.forest,cursor:'pointer'},'Got it'); okB.dataset.gp = 'wk-ok'; okB.dataset.live = '1'; okB.onclick = closeHelp; k.appendChild(okB); o.appendChild(k); wrap.appendChild(o); card = o; };
    if (helpPage == 1) { k.style.fontSize = '12px';
      line('Bunny Patch is a second game. ' + PN + ' visitors pop up, a few at a time. Bonk the gophers and leave the bunnies alone: they are friends.').style.fontSize = '12px';
      const pg = el('div',{display:'grid',gridTemplateColumns:'1fr',gap:'3px',marginTop:'6px'}); pg.dataset.gp = 'wk-ppics';
      [['normal','Gopher: 1 point.'],['gold','Gold gopher: 3 points.'],['bunny','Bunny: do NOT bonk it. Your mallet rests for 1 second.']].forEach(([t,txt]) => {
        const r = el('div',{display:'flex',alignItems:'center',gap:'8px',minHeight:'40px'}); const p = el('div',{width:'32px',height:'40px',flex:'0 0 32px',overflow:'hidden'}); p.dataset.pic = t; p.innerHTML = art(t);
        r.append(p, el('div',{fontSize:'12px',lineHeight:'15px',fontWeight:600},txt)); pg.appendChild(r); });
      k.appendChild(pg);
      line('No lives, no clock and no powers. The round is over after visitor ' + PN + '. They come and go faster towards the end. The most you can score is ' + PMAX + '.').style.fontSize = '12px';
      line('It pays no tickets and is not saved. Its records stay on this device.').style.fontSize = '12px';
      const pr = el('div',{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'6px',marginTop:'8px'});
      [['pb','Best round'],['pg','Rounds'],['pc','Rounds with no bunny bumped']].forEach(([f,n]) => { const c = el('div',{background:'#efe6cf',border:'2px solid ' + INK,borderRadius:'8px',padding:'3px 2px',textAlign:'center'});
        const v = el('div',{fontSize:'15px',fontWeight:700}, String(REC[f] || 0)); v.dataset.prec = f; c.append(v, el('div',{fontSize:'9.5px',lineHeight:'11px',fontWeight:600,opacity:.8},n)); pr.appendChild(c); });
      k.appendChild(pr);
      const cl = line(malOpen('carrot') ? 'You have the Carrot mallet. Pick it on the How to play page.' : 'Score ' + CARROT_NEED + ' in one round to earn the Carrot mallet.'); cl.style.fontSize = '12px'; cl.dataset.gp = 'wk-carrot';
      const foot = el('div',{marginTop:'8px',textAlign:'center',fontSize:'12px',lineHeight:'15px',fontWeight:700});
      if (!patchOpen()) { foot.dataset.gp = 'wk-plock'; foot.innerHTML = ico(LOCK,18) + ' Opens after ' + PATCH_NEED + ' games of Whack-a-Gopher. Games so far: ' + Math.min(PATCH_NEED, REC.g || 0) + ' of ' + PATCH_NEED + '.'; }
      else if (pend) { foot.dataset.gp = 'wk-pbusy'; foot.textContent = 'A saved game is waiting. Resume it or start a new game first.'; }
      else { const go = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'14px',padding:'6px 20px',borderRadius:'999px',border:'2px solid ' + INK,background:'#f2c46a',color:INK,cursor:'pointer'},'Play Bunny Patch'); go.dataset.gp = 'wk-pgo'; go.dataset.live = '1'; go.onclick = e => { e.stopPropagation(); closeHelp(); run(null,'patch'); }; foot.appendChild(go); }
      k.appendChild(foot); okBtn(); return; }
    if (helpPage == 2) {   // 44u
      line('Gopher Parade is a third game. The gophers pop up together in party hats and each holds a number. Bonk them in counting order: 1, 2, 3 and so on.').style.fontSize = '12px';
      const row = el('div',{display:'flex',justifyContent:'center',gap:'14px',marginTop:'6px'}); row.dataset.gp = 'wk-qpics';
      [1,2,3,4].forEach(n => { const p = el('div',{width:'50px',height:'62px',flex:'0 0 50px',position:'relative',overflow:'hidden'}); p.dataset.pic = 'party'; p.innerHTML = art('party');
        p.appendChild(el('div',{position:'absolute',left:'50%',top:'60%',transform:'translateX(-50%)',background:'#fbf3dc',border:'2px solid ' + INK,borderRadius:'5px',padding:'0 5px',fontWeight:700,fontSize:'13px',lineHeight:'15px',color:INK}, String(n))); row.appendChild(p); });
      k.appendChild(row);
      line('The right number: 1 point. A whole wave counted: ' + PAR_BONUS + ' more, and the next wave has one more gopher (3 at first, up to ' + PAR_MAX + ').').style.fontSize = '12px';
      line('A wrong number hurts nobody: the wave ducks and a smaller one comes, so you count from 1 again.').style.fontSize = '12px';
      line('You have ' + PAR_T + ' seconds. No lives and no powers. The clock waits while the game is paused. It pays no tickets and is not saved. Its records stay on this device.').style.fontSize = '12px';
      const qr = el('div',{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'6px',marginTop:'8px'});
      [['qb','Best parade'],['qg','Parades'],['qw','Longest wave counted']].forEach(([f,n]) => { const c = el('div',{background:'#efe6cf',border:'2px solid ' + INK,borderRadius:'8px',padding:'3px 2px',textAlign:'center'});
        const v = el('div',{fontSize:'15px',fontWeight:700}, String(REC[f] || 0)); v.dataset.qrec = f; c.append(v, el('div',{fontSize:'9.5px',lineHeight:'11px',fontWeight:600,opacity:.8},n)); qr.appendChild(c); });
      k.appendChild(qr);
      const ql = line(malOpen('party') ? 'You have the Party mallet. Pick it on the How to play page.' : 'Score ' + PARTY_NEED + ' in one parade to earn the Party mallet.'); ql.style.fontSize = '12px'; ql.dataset.gp = 'wk-party';
      const foot = el('div',{marginTop:'8px',textAlign:'center',fontSize:'12px',lineHeight:'15px',fontWeight:700});
      if (!parOpen()) { foot.dataset.gp = 'wk-qlock'; foot.innerHTML = ico(LOCK,18) + ' Opens after ' + PAR_NEED + ' rounds of Bunny Patch. Rounds so far: ' + Math.min(PAR_NEED, REC.pg || 0) + ' of ' + PAR_NEED + '.'; }
      else if (pend) { foot.dataset.gp = 'wk-qbusy'; foot.textContent = 'A saved game is waiting. Resume it or start a new game first.'; }
      else { const go = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'14px',padding:'6px 20px',borderRadius:'999px',border:'2px solid ' + INK,background:'#f2c46a',color:INK,cursor:'pointer'},'Play Gopher Parade'); go.dataset.gp = 'wk-qgo'; go.dataset.live = '1'; go.onclick = e => { e.stopPropagation(); closeHelp(); run(null,'parade'); }; foot.appendChild(go); }
      k.appendChild(foot); okBtn(); return; }
    if (helpPage == 4) {   // 48l Daily Dig
      line('Daily Dig is a fifth game. ' + DN + ' visitors pop up in an order that is laid out new every day and stays the same all day, so you can learn it and try again.').style.fontSize = '12px';
      const pg = el('div',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'3px 10px',marginTop:'6px'}); pg.dataset.gp = 'wk-dpics';
      [['normal','Gopher: 1 point.'],['gold','Gold gopher: 3 points.'],['miner','Lamp gopher: two bonks, 4 points.'],['bunny','Bunny: do NOT bonk it. Your mallet rests for 1 second.']].forEach(([t,txt]) => {
        const r = el('div',{display:'flex',alignItems:'center',gap:'8px',minHeight:'40px'}); const p = el('div',{width:'32px',height:'40px',flex:'0 0 32px',overflow:'hidden'}); p.dataset.pic = t; p.innerHTML = art(t);
        r.append(p, el('div',{fontSize:'12px',lineHeight:'15px',fontWeight:600},txt)); pg.appendChild(r); });
      k.appendChild(pg);
      line('No lives, no clock and no powers. The most you can score is ' + DMAX + '. One star at ' + DSTAR[0] + ' points, two at ' + DSTAR[1] + ', three at ' + DSTAR[2] + '.').style.fontSize = '12px';
      line('It pays no tickets and is not saved. Its records stay on this device. Today\'s best and stars start again with tomorrow\'s dig; the totals stay. Dig on days in a row to build a row. Three stars on ' + LANTERN_NEED + ' days earn the Lantern mallet.').style.fontSize = '12px';
      const td = digToday(), sr = starRow(td.s, 24, 1); sr.style.marginTop = '7px'; k.appendChild(sr);
      const dr = el('div',{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:'4px',marginTop:'7px'});
      [[td.b,'Best today','db'],[REC.dh || 0,'Best ever','dh'],[REC.dg || 0,'Days dug','dg'],[REC.dt || 0,'Stars in all','dt']].forEach(([val,n,f]) => { const c = el('div',{background:'#efe6cf',border:'2px solid ' + INK,borderRadius:'8px',padding:'3px 2px',textAlign:'center'});
        const v = el('div',{fontSize:'15px',fontWeight:700}, String(recBad ? 0 : val)); v.dataset.drec = f; c.append(v, el('div',{fontSize:'9.5px',lineHeight:'11px',fontWeight:600,opacity:.8},n)); dr.appendChild(c); });
      [[digRow(),'Days in a row','dk'],[digLong(),'Longest row','dx']].forEach(([val,n,f]) => { const c = el('div',{background:'#efe6cf',border:'2px solid ' + INK,borderRadius:'8px',padding:'3px 2px',textAlign:'center'});   // 50v
        const v = el('div',{fontSize:'15px',fontWeight:700}, String(val)); v.dataset.drow = f; c.append(v, el('div',{fontSize:'9.5px',lineHeight:'11px',fontWeight:600,opacity:.8},n)); dr.appendChild(c); });
      k.appendChild(dr);
      const frow = el('div',{display:'flex',alignItems:'center',gap:'10px',marginTop:'8px'}), lslot = el('div',{flex:'0 0 auto'}); frow.dataset.gp = 'wk-dfoot';
      const drawLan = () => { lslot.innerHTML = ''; const open = malOpen('lantern'), on = malNow() == 'lantern', have = Math.min(LANTERN_NEED, +REC.d3 || 0);
        const x = el('button',{fontFamily:A.font,display:'flex',alignItems:'center',gap:'6px',background:on ? '#dfeab0' : '#efe6cf',border:(on ? '3px' : '2px') + ' solid ' + INK,borderRadius:'10px',padding:'3px 10px',cursor:open ? 'pointer' : 'not-allowed',opacity:open ? 1 : .55,color:INK,minHeight:'38px'});
        x.dataset.mal = 'lantern'; x.dataset.open = open ? '1' : '0'; x.dataset.on = on ? '1' : '0'; if (open) x.dataset.live = '1'; else x.title = 'To earn: three stars on ' + LANTERN_NEED + ' days';
        const p = el('div',{width:'26px',height:'26px',flex:'0 0 26px'}); p.innerHTML = svg(mallet('lantern'));
        const tx = el('div',{textAlign:'left'}); tx.append(el('div',{fontSize:'12px',lineHeight:'14px',fontWeight:700},'Lantern mallet'), el('div',{fontSize:'10px',lineHeight:'12px',fontWeight:600,whiteSpace:'nowrap'}, on ? 'in your hand' : open ? 'pick it' : 'three-star days: ' + have + ' of ' + LANTERN_NEED));
        x.append(p, tx); x.onclick = ev => { ev.stopPropagation(); if (!open) { A.sfx('bad'); return; } REC.mal = 'lantern'; recSave(); A.sfx('flip'); drawLan(); const nb = lslot.querySelector('[data-mal=lantern]'); if (nb) nb.focus(); }; lslot.appendChild(x); };
      drawLan();
      const foot = el('div',{flex:'1 1 auto',textAlign:'center',fontSize:'12px',lineHeight:'15px',fontWeight:700});
      if (!digOpen()) { foot.dataset.gp = 'wk-dlock'; foot.innerHTML = ico(LOCK,18) + ' Opens after ' + DIG_NEED + ' finished Gopher Parade. Parades so far: ' + Math.min(DIG_NEED, REC.qg || 0) + ' of ' + DIG_NEED + '.'; }
      else if (pend) { foot.dataset.gp = 'wk-dbusy'; foot.textContent = 'A saved game is waiting. Resume it or start a new game first.'; }
      else { const go = el('button',{fontFamily:A.font,fontWeight:700,fontSize:'14px',padding:'6px 20px',borderRadius:'999px',border:'2px solid ' + INK,background:'#f2c46a',color:INK,cursor:'pointer'},'Play today\'s dig'); go.dataset.gp = 'wk-dgo'; go.dataset.live = '1'; go.onclick = e => { e.stopPropagation(); closeHelp(); run(null,'daily'); }; foot.appendChild(go); }
      frow.append(lslot, foot); k.appendChild(frow); okBtn(); return; }
    if (helpPage == 3) {   // 46h Medals
      line('Each of the four games has a bronze, a silver and a gold medal. They are read from your records on this device, so your old bests count. In Rush, Bunny Patch and the parade the top right corner names the score of the next medal. Medals pay no points and no tickets.').style.fontSize = '12px';
      if (recBad) { const bl = line('The records on this device cannot be read just now, so no medal is shown. Nothing is lost and nothing is written.'); bl.style.fontSize = '12px'; bl.dataset.gp = 'wk-mbad'; }
      const rows = el('div',{display:'grid',gridTemplateColumns:'1fr',gap:'5px',marginTop:'7px'});
      MED.forEach(e => { const m = medalOf(e), v = recBad ? 0 : +REC[e.rec] || 0;
        const r = el('div',{display:'flex',alignItems:'center',gap:'8px',background:'#efe6cf',border:'2px solid ' + INK,borderRadius:'10px',padding:'3px 8px'}); r.dataset.md = e.k; r.dataset.m = m; r.dataset.v = v;
        const big = el('div',{width:'38px',height:'38px',flex:'0 0 38px'}); big.innerHTML = svg(MEDAL(m));
        const mid = el('div',{flex:'1 1 auto',minWidth:0}); mid.append(el('div',{fontSize:'13px',lineHeight:'16px',fontWeight:700},e.n), el('div',{fontSize:'11px',lineHeight:'14px',fontWeight:600,opacity:.85}, (e.lv ? 'Best level: ' + v : 'Best: ' + fmtN(v) + (v == 1 ? ' point' : ' points')) + (m ? ' (' + MN[m] + ')' : '')));
        const tiers = el('div',{display:'flex',gap:'7px',flex:'0 0 auto'});
        [1,2,3].forEach(t => { const c = el('div',{display:'flex',flexDirection:'column',alignItems:'center',width:'50px',opacity:m >= t ? 1 : .5}); c.dataset.tier = t; c.dataset.got = m >= t ? '1' : '0';
          const i = el('div',{width:'22px',height:'22px'}); i.innerHTML = svg(MEDAL(t)); c.append(i, el('div',{fontSize:'9.5px',lineHeight:'11px',fontWeight:700,whiteSpace:'nowrap'}, e.lv ? 'level ' + e.lim[t - 1] : fmtN(e.lim[t - 1]))); tiers.appendChild(c); });
        r.append(big, mid, tiers); rows.appendChild(r); });
      k.appendChild(rows);
      const pts = mPts(), open = malOpen('star'), pl = line('Bronze is 1 medal point, silver 2, gold 3. Medal points: ' + pts + ' of ' + MED.length*3 + '.'); pl.style.fontSize = '12px'; pl.style.marginTop = '7px'; pl.dataset.gp = 'wk-mpts'; pl.dataset.pts = pts;
      const srow = el('div',{display:'flex',alignItems:'center',gap:'10px',marginTop:'5px'});
      const drawStar = () => { srow.innerHTML = ''; const on = malNow() == 'star';
        const x = el('button',{fontFamily:A.font,display:'flex',alignItems:'center',gap:'6px',background:on ? '#dfeab0' : '#efe6cf',border:(on ? '3px' : '2px') + ' solid ' + INK,borderRadius:'10px',padding:'3px 10px',cursor:open ? 'pointer' : 'not-allowed',opacity:open ? 1 : .55,color:INK,minHeight:'38px',flex:'0 0 auto'});
        x.dataset.mal = 'star'; x.dataset.open = open ? '1' : '0'; x.dataset.on = on ? '1' : '0'; if (open) x.dataset.live = '1';
        const p = el('div',{width:'26px',height:'26px',flex:'0 0 26px'}); p.innerHTML = svg(mallet('star'));
        const tx = el('div',{textAlign:'left'}); tx.append(el('div',{fontSize:'12px',lineHeight:'14px',fontWeight:700},'Star mallet'), el('div',{fontSize:'10px',lineHeight:'12px',fontWeight:600}, on ? 'in your hand' : open ? 'pick it' : STAR_NEED + ' medal points'));
        x.append(p, tx); x.onclick = ev => { ev.stopPropagation(); if (!open) { A.sfx('bad'); return; } REC.mal = 'star'; recSave(); A.sfx('flip'); drawStar(); const nb = srow.querySelector('[data-mal=star]'); if (nb) nb.focus(); };
        srow.append(x, el('div',{fontSize:'11px',lineHeight:'14px',fontWeight:500,flex:'1 1 auto'}, open ? (on ? 'The Star mallet is in your hand. The other mallets are on the How to play page.' : 'You have the Star mallet. The other mallets are on the How to play page.') : 'The Star mallet is yours at ' + STAR_NEED + ' medal points. ' + (pts ? (STAR_NEED - pts) + ' to go.' : ''))); };
      drawStar(); k.appendChild(srow); okBtn(); return; }
    const learn = !!(A.edu && A.edu.on);
    line((TOUCH ? 'Tap' : 'Click') + ' a gopher to bonk it before it ducks. No clock: the game ends when your lives run out. Fill the green bar for the next level. ' + (TOUCH ? 'The round button pauses.' : 'Enter or the round button pauses. Arrow keys move a ring and Space bonks.'));
    if (learn) line('Learning is on: bonk only a gopher that holds the right answer. A wrong one costs a life.');
    const grid = el('div',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'2px 10px',marginTop:'5px'});
    [['normal','Gopher: 10 points. If it ducks first, you lose a life.'],['gold','Gold: 30 points. No harm if it gets away.'],['bomb','Bomb: do NOT bonk it. It costs a life.'],['helmet','Helmet (from level 3): two bonks.'],
     ['speedy','Speedy (from level 4): ducks very soon.'],['thief','Thief (from level 6): takes points if it escapes.'],['heart','Heart: one more life.'],['ice','Ice: freezes the field for 3.5 seconds.'],
     ['king','King (every 5 levels): bonk him out in 14 seconds or lose 2 lives.'],['tank','Tank mole: a pile of helmets, a big bonus, no harm.']].forEach(([t,txt]) => {
      const r = el('div',{display:'flex',alignItems:'center',gap:'6px',minHeight:'24px'}); const p = el('div',{width:'20px',height:'24px',flex:'0 0 20px',overflow:'hidden'}); p.dataset.pic = t; p.innerHTML = art(t);
      r.append(p, el('div',{fontSize:'10.5px',lineHeight:'12px',fontWeight:500},txt)); grid.appendChild(r); });
    k.appendChild(grid);
    line('Every 5 hits in a row raise the points (up to 4 times). Every 15 earn a power. An empty hole or a lost life ends the row.');
    line('Powers' + (TOUCH ? ' (tap the buttons)' : ' (Q, W, E or 1, 2, 3)') + ': Quake bonks every gopher that is up, never a bomb. Freeze stops the field for 4 seconds. Shield blocks the next 3 lost lives. Each new level gives one more.');
    const recs = el('div',{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:'4px',marginTop:'4px'});
    [['lv','Best level'],['sc','Best score'],['cb','Best combo'],['k','Kings'],['t','Tank moles'],['g','Games']].forEach(([f,n]) => { const c = el('div',{background:'#efe6cf',border:'2px solid ' + INK,borderRadius:'8px',padding:'2px 0',textAlign:'center'});
      const v = el('div',{fontSize:'13px',fontWeight:700}, f == 'sc' ? A.fmt(REC[f] || 0) : String(REC[f] || 0)); v.dataset.rec = f; c.append(v, el('div',{fontSize:'8.5px',fontWeight:600,opacity:.8},n)); recs.appendChild(c); });
    k.appendChild(recs);
    const mals = el('div',{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:'3px',marginTop:'4px'});
    const drawMals = () => { mals.innerHTML = ''; Object.keys(MAL).filter(id => id != 'star' && id != 'lantern').forEach(id => { const open = malOpen(id), on = malNow() == id;
      const x = el('button',{fontFamily:A.font,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'6px',background:on ? '#dfeab0' : '#efe6cf',border:(on ? '3px' : '2px') + ' solid ' + INK,borderRadius:'10px',padding:'2px 3px',cursor:open ? 'pointer' : 'not-allowed',opacity:open ? 1 : .55,color:INK,textAlign:'left',minHeight:'38px',minWidth:0});
      x.dataset.mal = id; x.dataset.open = open ? '1' : '0'; x.dataset.on = on ? '1' : '0'; if (open) x.dataset.live = '1';
      const p = el('div',{width:'20px',height:'20px',flex:'0 0 20px'}); p.innerHTML = svg(mallet(id));
      const top = el('div',{display:'flex',alignItems:'center',gap:'4px'}); top.append(p, el('div',{fontSize:'11px',lineHeight:'13px',fontWeight:700},MAL[id][0]));
      const tx = el('div',{fontSize:'9px',lineHeight:'10.5px',fontWeight:600,whiteSpace:'nowrap'}, on ? 'in your hand' : open ? 'pick it' : MAL[id][2]); if (!open) x.title = 'To earn: ' + MAL[id][2];
      x.style.gap = '0px'; x.append(top, tx); x.onclick = e => { e.stopPropagation(); if (!open) { A.sfx('bad'); return; } REC.mal = id; recSave(); A.sfx('flip'); drawMals(); const nb = mals.querySelector('[data-mal=' + id + ']'); if (nb) nb.focus(); }; mals.appendChild(x); }); };
    drawMals(); k.appendChild(mals);
    line('Rush (opens at level 3): 60 seconds, no lives. A bomb or a gopher that ducks takes 3 seconds, a heart gives 3. It pays no tickets and is not saved. Best Rush score: ' + A.fmt(REC.rb || 0) + '. Records stay on this device.');
    okBtn(); };
  const helpKey = e => { if (!card) return; const ae = document.activeElement;
    if (e.key == 'Tab') { const Ls = [...card.querySelectorAll('[data-live="1"]')]; e.preventDefault(); e.stopPropagation(); if (!Ls.length) return;   // 44u: Tab walks the card's own buttons in a ring and never leaves it
      let n = Ls.indexOf(ae); n = n < 0 ? (e.shiftKey ? Ls.length - 1 : 0) : (n + (e.shiftKey ? -1 : 1) + Ls.length) % Ls.length; Ls[n].focus(); return; }
    if ((e.key == 'h' || e.key == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) closeHelp(); return; }
    if ((e.key == 'Enter' || e.key == ' ') && ae && card.contains(ae) && ae.dataset && ae.dataset.live == '1') { e.stopPropagation(); return; }   // 42t: a focused tab or button of the card is pressed, the card stays
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  // ---- 42t: pause. `running` stays true, so a paused game is still the saved game. The screen is solid: a pause is never a free look ----
  const pause = () => { if (!running || !st || paused) return; paused = true; pauseAt = performance.now() + 350; readyT = 0; if (readyEl) { readyEl.remove(); readyEl = null; }
    const o = el('div',{position:'absolute',inset:0,background:'#01543f',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'8px',color:'#fff',textAlign:'center',zIndex:6,cursor:'pointer',touchAction:'none'}); o.dataset.gp = 'wk-pause';
    const ic = el('div',{width:'54px',height:'54px'}); ic.innerHTML = svg(PAUSE);
    o.append(ic, el('div',{fontSize:'32px',fontWeight:700,color:C.lime},'PAUSED'),
      el('div',{fontSize:'15px',fontWeight:500}, mode == 'daily' ? 'Daily Dig' + DOT + st.score + (st.score == 1 ? ' point' : ' points') : mode == 'parade' ? 'Gopher Parade' + DOT + st.score + (st.score == 1 ? ' point' : ' points') : mode == 'patch' ? 'Bunny Patch' + DOT + st.score + (st.score == 1 ? ' point' : ' points') : mode == 'rush' ? 'Rush' + DOT + A.fmt(st.score) + ' points' : 'Level ' + st.level + DOT + A.fmt(st.score) + ' points' + DOT + (st.lives == 1 ? '1 life left' : st.lives + ' lives left')),
      el('div',{fontSize:'15px',fontWeight:500}, TOUCH ? 'Tap to go on.' : 'Click, Space or Enter to go on.'));
    sureAt = 0;
    if (mode != 'normal') {   // 48l: a side game can be left from its pause (asks twice, counts nothing); the normal game has no Leave: it is the saved game
      const lb = el('button',{fontFamily:A.font,marginTop:'10px',fontWeight:700,fontSize:'14px',padding:'7px 20px',borderRadius:'999px',border:'2px solid #fff',background:'transparent',color:'#fff',cursor:'pointer',touchAction:'manipulation'}, TOUCH ? 'Leave this game' : 'Leave this game (L)'); lb.dataset.gp = 'wk-leave';
      lb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); leave(); }); o.append(lb); }
    o.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); unpause(); }); b.appendChild(o); pauseEl = o; };
  const leave = () => { if (!running || !st || !paused || mode == 'normal') return false; const now = performance.now(); if (now < pauseAt) return false; const lb = pauseEl && pauseEl.querySelector('[data-gp=wk-leave]');
    if (now > sureAt) { sureAt = now + 3000; A.sfx('flip'); if (lb) { lb.textContent = TOUCH ? 'Tap again to leave' : 'Press again to leave'; lb.style.background = '#fff'; lb.style.color = '#01543f'; const at = sureAt; setTimeout(() => { if (sureAt == at && lb.isConnected) { sureAt = 0; lb.textContent = TOUCH ? 'Leave this game' : 'Leave this game (L)'; lb.style.background = 'transparent'; lb.style.color = '#fff'; } }, 3000); } return false; }
    const m = mode, nm = MNAME[m]; running = false; paused = false; sureAt = 0; if (offL) { offL(); offL = null; } st = null; clearTimeout(sayTo); if (pauseEl) { pauseEl.remove(); pauseEl = null; } leftOf = m; lastEnd = {left:m}; A.sfx('step');
    screen(m == 'daily' ? 'DIG LEFT' : m == 'rush' ? 'RUSH LEFT' : m == 'patch' ? 'PATCH LEFT' : 'PARADE LEFT', ['You left ' + (m == 'rush' ? 'the Rush' : m == 'patch' ? 'the patch' : m == 'parade' ? 'the parade' : 'the dig') + '. Nothing was counted and no record moved.'], [[nm + ' again',()=>run(null,m)],['Normal game',()=>run()],['How to play',()=>openHelp(m == 'patch' ? 1 : m == 'parade' ? 2 : m == 'daily' ? 4 : 0)]], 700, m == 'daily' ? null : MED[m == 'rush' ? 1 : m == 'patch' ? 2 : 3]); return true; };
  const unpause = () => { if (!paused || performance.now() < pauseAt) return; paused = false; sureAt = 0; if (pauseEl) { pauseEl.remove(); pauseEl = null; } readyT = .6;
    readyEl = el('div',{position:'absolute',left:'50%',top:'226px',transform:'translateX(-50%)',background:PAPER,color:INK,border:'3px solid ' + INK,borderRadius:'999px',padding:'4px 22px',fontWeight:700,fontSize:'22px',zIndex:6,pointerEvents:'none'},'READY'); readyEl.dataset.gp = 'wk-ready'; b.appendChild(readyEl); };
  const onBlur = () => pause(), onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);

  const run = (init, rush) => { const patch = rush == 'patch', par = rush == 'parade', day = rush == 'daily'; rush = rush === true || rush == 'rush'; inRush = rush || patch || par || day; mode = day ? 'daily' : par ? 'parade' : patch ? 'patch' : rush ? 'rush' : 'normal'; leftOf = '';
    paused = false; readyT = 0; pauseEl = null; readyEl = null;
    if (offL) { offL(); offL = null; }
    clearTimeout(endTo); closeHelp(); scr = null; scrGo = null;
    b.innerHTML = ''; field(patch, par, day); b.dataset.fx = fxOn() ? '1' : '0';
    if (init && !rush) pend = null;
    st = Object.assign({level:1,score:0,lives:A.lives(A.D(7,5,3)+A.U('life')),whacks:0,charges:{quake:1+A.U('charge'),freeze:1+A.U('charge'),shield:1+A.U('charge')},shield:0,bestCombo:0}, init||{});
    st.charges = Object.assign({quake:0,freeze:0,shield:0}, st.charges); st.combo = 0;
    if (!(st.level >= 1)) st.level = 1; if (!(st.lives >= 1)) st.lives = 1; if (!(st.score >= 0)) st.score = 0; if (!(st.whacks >= 0)) st.whacks = 0; if (!(st.shield >= 0)) st.shield = 0; if (!(st.bestCombo >= 0)) st.bestCombo = 0;   // an odd save is repaired upwards, never thrown away
    fresh = {}; newMd = null; starNew = false; const mE = medNow(); medSaid = medalOf(mE);   // 46h
    let spawnT = .7, frozen = 0, king = null, kingT = 0, tankT = 3 + Math.random()*4, fxN = {stars:0, mallets:0, shakes:0}, pops = [], tl = 60;   // tl: the Rush clock
    let pq = [], restT = 0, pBump = 0;   // 42t Bunny Patch: the visitors still to come, the mallet's rest, bunnies bumped
    if (patch) { for (let n = 0; n < PN; n++) pq.push(n < 26 ? 'normal' : n < 30 ? 'gold' : 'bunny'); for (let n = pq.length - 1; n > 0; n--) { const j = Math.random()*(n + 1)|0, t = pq[n]; pq[n] = pq[j]; pq[j] = t; } st.score = 0; st.level = 1; }
    let wN = 3, wNext = 1, wGap = .5, wBig = 0, wDone = 0, wMiss = 0, cur = -1;   // 44u Gopher Parade: the wave's size, the number to bonk next, the wait before the next wave; cur: the keyboard's ring
    if (par) { st.score = 0; st.level = 1; tl = PAR_T; }
    const digKey = day ? dayKey() : '', plan = day ? digPlan(digKey) : []; let dT = 0, dI = 0, dStar = day ? digToday().s : 0, dSaid = 0, dHalf = 0;   // 48l Daily Dig
    if (day) { st.score = 0; st.level = 1; }
    const sstat = rush || patch || par || day ? () => {} : (k,v,m) => stat(api,k,v,m), putScore = () => { if (!rush && !patch && !par && !day) api.score(st.score); };   // Rush pays nothing and reports nothing
    const learn = !patch && !par && !day && !!(A.edu && A.edu.on); let prob = learn ? A.problem() : null;
    const edu = ok => { if (rush || patch || par || day) return; try { api.edu && api.edu(ok); } catch(e){} };
    putScore();
    const hud = el('div',{position:'absolute',top:'10px',left:'16px',right:'16px',display:'flex',justifyContent:'space-between',alignItems:'center',color:C.cream,fontWeight:700,fontSize:'16px',gap:'8px',height:'22px',whiteSpace:'nowrap'});
    const hL = el('span'), hH = el('span',{color:'#ffd0e8',letterSpacing:'1px'}), hC = el('span',{color:C.lime,minWidth:'96px',textAlign:'right',fontSize:'14px'});
    hL.dataset.gp = 'wk-lv'; hH.dataset.gp = 'wk-lives'; hC.dataset.gp = 'wk-combo';
    hud.append(hL,hH,hC); b.appendChild(hud);
    const bar = el('div',{position:'absolute',top:'38px',left:'16px',right:'16px',height:'6px',background:'rgba(0,0,0,.3)',borderRadius:'999px',overflow:'hidden'});
    const barIn = el('div',{height:'100%',width:'0%',background:C.lime,transition:'width .2s'}); bar.appendChild(barIn); b.appendChild(bar);
    const msg = el('div',{position:'absolute',top:'48px',left:0,right:0,textAlign:'center',color:C.lime,fontWeight:700,fontSize:'13px',letterSpacing:'.06em',height:'18px',lineHeight:'18px',whiteSpace:'nowrap',transition:'opacity .3s',opacity:0}); msg.dataset.gp = 'wk-msg'; b.appendChild(msg);
    const grid = el('div',{position:'absolute',top:'74px',left:'30px',right:'30px',height:'326px',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gridTemplateRows:'repeat(3,1fr)',gap:'14px',transition:'filter .3s'}); b.appendChild(grid);
    const holes = [...Array(9)].map((_,i)=>{
      const hEl = el('div',{position:'relative',overflow:'hidden',cursor:'crosshair',touchAction:'none'}); hEl.dataset.hole = i;
      const back = el('div',{position:'absolute',left:0,right:0,bottom:0,height:'42%',pointerEvents:'none'}); back.innerHTML = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" width="100%" height="100%" style="display:block"><ellipse cx="50" cy="15" rx="42" ry="12" fill="#3a2612" stroke="' + INK + '" stroke-width="2.4"/></svg>';
      const m = el('div',{position:'absolute',left:'22%',width:'56%',aspectRatio:'64 / 80',top:'100%',transition:'top .11s ease-out, transform .08s',pointerEvents:'none'});
      m.className = 'wk-g'; m.style.animationDelay = (-i*.37)+'s';
      const pic = el('div',{position:'absolute',inset:0});
      const sign = el('div',{position:'absolute',left:'50%',top:'57%',transform:'translateX(-50%)',background:'#fbf3dc',border:'2px solid ' + INK,borderRadius:'6px',padding:'0 5px',fontWeight:700,fontSize:'18px',lineHeight:'21px',color:INK,display:'none',whiteSpace:'nowrap'});
      m.append(pic,sign);
      const front = el('div',{position:'absolute',left:0,right:0,bottom:0,height:'42%',pointerEvents:'none',zIndex:2}); front.innerHTML = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" width="100%" height="100%" style="display:block"><path d="M8 15 A42 12 0 0 0 92 15 C99 17 100 32 97 41 L3 41 C0 32 1 17 8 15 Z" fill="#a5733a" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 33 h9 M40 36 h12 M70 32 h10" fill="none" stroke="#8a5d2c" stroke-width="2" stroke-linecap="round"/></svg>';
      const tag = el('div',{position:'absolute',left:'50%',bottom:'3px',transform:'translateX(-50%)',zIndex:3,background:'rgba(43,33,24,.86)',color:'#fbf3dc',borderRadius:'999px',padding:'1px 7px',fontSize:'9.5px',lineHeight:'13px',fontWeight:700,letterSpacing:'.06em',whiteSpace:'nowrap',pointerEvents:'none',display:'none'});
      hEl.append(back,m,front,tag); grid.appendChild(hEl);
      hEl.addEventListener('pointerdown', e=>{ e.preventDefault(); if (cur >= 0) ring(-1); hit(i); });
      return {el:hEl,m,pic,sign,tagEl:tag,up:false,type:null,hp:0,ttl:0,cracked:false,label:null};
    });
    const ab = el('div',{position:'absolute',left:'24px',right:'76px',bottom:'12px',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'8px'}); b.appendChild(ab);
    const PB = el('button',{position:'absolute',right:'22px',bottom:'14px',width:'42px',height:'42px',padding:0,border:'none',background:'transparent',cursor:'pointer',zIndex:3,touchAction:'manipulation'}); PB.dataset.gp = 'wk-pb'; PB.title = 'Pause'; PB.setAttribute('aria-label','Pause'); PB.innerHTML = svg(PAUSE);
    PB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); pause(); }); b.appendChild(PB);
    if (patch || par || day) { ab.style.display = 'none'; const pl = el('div',{position:'absolute',left:'24px',right:'76px',bottom:'12px',height:'46px',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',color:C.cream,fontWeight:700,fontSize:'14px',textAlign:'center',pointerEvents:'none'}); pl.dataset.gp = 'wk-pline';
      const bp = el('div',{width:'30px',height:'38px',flex:'0 0 30px',overflow:'hidden'}); bp.innerHTML = art(day ? 'miner' : par ? 'party' : 'bunny'); pl.append(bp, el('div',{}, day ? 'Lamp gophers take two bonks. Not the bunnies.' : par ? 'Bonk them in counting order: 1, 2, 3 ...' : 'Bunnies are friends: do not bonk them.')); b.appendChild(pl); }
    const abBtn = {};
    ABIL.forEach(([id,name,key,pic])=>{ const x = el('button',{fontFamily:A.font,border:'2px solid ' + INK,borderRadius:'12px',padding:'4px 4px',fontWeight:700,fontSize:'14px',lineHeight:1.15,display:'flex',alignItems:'center',justifyContent:'center',gap:'5px',minHeight:'44px',touchAction:'manipulation'});
      x.dataset.ab = id; const ic = el('div',{width:'26px',height:'26px',flex:'0 0 26px'}); ic.innerHTML = svg(pic); const tx = el('div',{textAlign:'left'});
      const t1 = el('div'), t2 = el('div',{fontSize:'10px',fontWeight:500,opacity:.85},TOUCH ? 'tap' : key); tx.append(t1,t2); x.append(ic,tx); x.onclick = ()=>use(id); ab.appendChild(x); abBtn[id] = [x,t1,name]; });

    const ring = i => { cur = i; holes.forEach((h,n) => { h.el.style.outline = n == i ? '3px dashed #fbf3dc' : ''; h.el.style.outlineOffset = '-3px'; h.el.style.borderRadius = '14px'; h.el.dataset.cur = n == i ? '1' : ''; }); };
    run.key = e => { const d = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];   // 44u: arrow keys move a ring over the holes (it shows at the first press), Space bonks the hole in the ring
      if (d) { if (cur < 0) ring(4); else ring(Math.max(0, Math.min(2, (cur/3|0) + d[1]))*3 + Math.max(0, Math.min(2, cur%3 + d[0]))); return true; }
      if (e.key == ' ') { if (cur >= 0 && !e.repeat) hit(cur); return true; } return false; };
    const wave = () => { holes.forEach(x => { if (x.up) hide(x); }); const ix = [0,1,2,3,4,5,6,7,8]; for (let n = 8; n > 0; n--) { const j = Math.random()*(n + 1)|0, t = ix[n]; ix[n] = ix[j]; ix[j] = t; }
      for (let n = 0; n < wN; n++) { const h = holes[ix[n]]; show(h,'party'); setLabel(h, n + 1); h.ttl = 1e9; } wNext = 1; };
    const tagSet = (h,t) => { h.tagEl.textContent = t || ''; h.tagEl.style.display = t ? 'block' : 'none'; };
    // 48l: a note that comes while another is still fresh waits its turn (four wait at most; one that is showing or waiting is not said twice), so '15 COMBO' is no longer wiped out by 'LEVEL 4' in the same bonk
    let sayQ = [], sayNow = '', sayMin = 0, sayN = 0;
    const sayShow = t => { sayNow = t; sayN++; said.push(t); if (said.length > 12) said.shift(); sayMin = performance.now() + 900; msg.textContent = t; msg.style.opacity = 1; msg.style.color = C.lime; msg.style.fontSize = '13px'; clearTimeout(sayTo);
      sayTo = setTimeout(function nx(){ if (sayQ.length) { const q = sayQ.shift(); sayShow(q); return; } sayTo = setTimeout(()=>{ sayNow = ''; if (learn) showProb(); else msg.style.opacity = 0; }, 1400); }, 900); };
    const said = [];
    const say = t => { if (sayNow && performance.now() < sayMin || sayQ.length) { if (t == sayNow || sayQ.includes(t)) return; if (sayQ.length >= 4) sayQ.shift(); sayQ.push(t); return; } sayShow(t); };
    const showProb = () => { if (!learn) return; msg.textContent = 'WHACK THE ANSWER' + DOT + A.qText(prob); msg.style.opacity = 1; msg.style.color = '#ffffff'; msg.style.fontSize = '16px'; };
    const labelOf = () => Math.random() < .42 ? prob.a : prob.choices.filter(c=>c!==prob.a)[Math.random()*2|0];
    const setLabel = (h,v) => { h.label = v; h.sign.textContent = String(v); h.sign.style.fontSize = String(v).length>3 ? '15px' : String(v).length>2 ? '17px' : '19px'; h.sign.style.display = 'block'; tagSet(h,''); };
    const newProb = () => { prob = A.problem(); holes.forEach(x=>{ if (x.up && x.label!=null) setLabel(x,labelOf()); }); showProb(); };
    const mult = () => Math.min(4, 1 + Math.floor(st.combo/5)*.25);
    const pop = (txt,i,col) => { const h = holes[i].el; pops.push(txt); if (pops.length > 12) pops.shift();
      const t = el('div',{position:'absolute',left:(grid.offsetLeft+h.offsetLeft+h.offsetWidth/2)+'px',top:(grid.offsetTop+h.offsetTop+6)+'px',transform:'translateX(-50%)',color:col||C.lime,fontWeight:700,fontSize:'18px',pointerEvents:'none',transition:'transform .7s ease-out, opacity .7s',zIndex:4,textShadow:'0 2px 0 rgba(0,0,0,.55)',whiteSpace:'nowrap'},txt);
      b.appendChild(t); requestAnimationFrame(()=>{ t.style.transform='translate(-50%,-36px)'; t.style.opacity=0; }); setTimeout(()=>t.remove(),760); };
    // feel: a mallet swing and a few stars where the bonk lands, a small shake when a life goes (only with Animations on)
    const swing = (i, stars) => { if (!fxOn() || !b.animate) return; const h = holes[i].el, cx = grid.offsetLeft + h.offsetLeft + h.offsetWidth/2, cy = grid.offsetTop + h.offsetTop;
      const m = el('div',{position:'absolute',left:(cx + 6)+'px',top:(cy - 30)+'px',width:'54px',height:'54px',pointerEvents:'none',zIndex:4,transformOrigin:'50% 100%'}); m.innerHTML = svg(mallet(malNow())); b.appendChild(m); fxN.mallets++;
      m.animate([{transform:'rotate(55deg)',opacity:1},{transform:'rotate(-38deg)',opacity:1,offset:.55},{transform:'rotate(-30deg)',opacity:0}],{duration:210,easing:'ease-in'}).onfinish = () => m.remove(); setTimeout(()=>m.remove(), 400);
      for (let n = 0; n < (stars || 0); n++) { const s = el('div',{position:'absolute',left:(cx - 7)+'px',top:(cy + 14)+'px',width:'14px',height:'14px',pointerEvents:'none',zIndex:4}); s.innerHTML = svg(STAR); b.appendChild(s); fxN.stars++;
        const a = -Math.PI*(.15 + .7*(n + Math.random()*.6)/(stars)), d = 30 + Math.random()*16;
        s.animate([{transform:'translate(0,0) scale(.5)',opacity:1},{transform:'translate(' + (Math.cos(a)*d).toFixed(1) + 'px,' + (Math.sin(a)*d).toFixed(1) + 'px) scale(1.1) rotate(80deg)',opacity:0}],{duration:380,easing:'ease-out'}).onfinish = () => s.remove(); setTimeout(()=>s.remove(), 600); } };
    const shake = px => { if (!fxOn() || !b.animate) return; fxN.shakes++; b.animate([{transform:'translateX(-' + px + 'px)'},{transform:'translateX(' + px + 'px)'},{transform:'translateX(-' + (px/2) + 'px)'},{transform:'none'}],{duration:260}); };
    // 46h: a medal banner in the middle of the field (it never stops the game and takes no clicks)
    const medBan = (m, txt) => { const o = el('div',{position:'absolute',left:'50%',top:'150px',transform:'translateX(-50%)',background:PAPER,color:INK,border:'3px solid ' + INK,borderRadius:'999px',padding:'3px 16px 3px 8px',display:'flex',alignItems:'center',gap:'8px',fontWeight:700,fontSize:'15px',whiteSpace:'nowrap',zIndex:4,pointerEvents:'none',transition:'opacity .4s'}); o.dataset.gp = 'wk-medban'; o.dataset.m = m;
      const i = el('div',{width:'30px',height:'30px',flex:'0 0 30px'}); i.innerHTML = svg(MEDAL(m)); o.append(i, el('div',{},txt)); b.querySelectorAll('[data-gp=wk-medban]').forEach(x => x.remove()); b.appendChild(o); fxN.medBan = (fxN.medBan || 0) + 1; lastBan = txt;
      try { A.tone(660, .1, 'triangle', .07); A.tone(990, .16, 'triangle', .07, .11); } catch(x) {}
      if (fxOn() && b.animate) for (let n = 0; n < 8; n++) { const s = el('div',{position:'absolute',left:'233px',top:'160px',width:'14px',height:'14px',pointerEvents:'none',zIndex:4}); s.innerHTML = svg(STAR); b.appendChild(s); fxN.stars++; const a = n*Math.PI/4 + .3, d = 70 + Math.random()*30;
        s.animate([{transform:'translate(0,0) scale(.5)',opacity:1},{transform:'translate(' + (Math.cos(a)*d*1.5).toFixed(1) + 'px,' + (Math.sin(a)*d*.6).toFixed(1) + 'px) scale(1.2) rotate(90deg)',opacity:0}],{duration:620,easing:'ease-out'}).onfinish = () => s.remove(); setTimeout(()=>s.remove(), 800); }
      setTimeout(() => { o.style.opacity = 0; }, 1700); setTimeout(() => o.remove(), 2200); };
    const bonkSound = () => { try { A.tone(300 + Math.min(30, st.combo)*14, .07, 'square'); A.tone(150, .05, 'triangle', .05); } catch(e) { A.sfx('hit'); } };
    let hudKey = '';
    const paint = () => { if (!st) return;
      if (!mE.lv && !recBad && medSaid < 3) { const t = tierOf(mE, st.score); if (t > medSaid) { medSaid = t; medBan(t, MN[t].toUpperCase() + ' MEDAL SCORE'); } }   // 46h: said once for each medal you do not hold yet
      hL.textContent = day ? 'DIG'+DOT+st.score : par ? 'PARADE'+DOT+st.score : patch ? 'PATCH'+DOT+st.score : 'LV '+st.level+DOT+A.fmt(st.score);
      const left = patch ? pq.length + holes.filter(h=>h.up).length : day ? plan.length - dI + holes.filter(h=>h.up).length : 0;
      if (day) { const ds = digStars(st.score); if (ds > dSaid) { dSaid = ds; if (ds > dStar) { say(ds == 1 ? 'ONE STAR' : ds == 2 ? 'TWO STARS' : 'THREE STARS'); try { A.tone(620 + ds*120, .12, 'triangle', .07); } catch(x) {} } } }
      const lv = Math.max(0, st.lives), key = (patch || day ? 'P' + left : rush || par ? 'T' + Math.ceil(tl) : lv) + '/' + st.shield;
      if (key != hudKey) { hudKey = key; hH.innerHTML = (patch || day ? '<span style="color:#fff">LEFT ' + left + '</span>' : rush || par ? '<span style="color:' + (tl < 10 ? '#ffb3ab' : '#fff') + '">TIME ' + Math.max(0, Math.ceil(tl)) + '</span>' : lv <= 7 ? ico(HEART,17).repeat(lv) : ico(HEART,17) + ' <span style="color:#fff">' + lv + '</span>') + (st.shield ? ' &nbsp;' + ico(SHIELD,17) + ' <span style="color:#d9eef2">' + st.shield + '</span>' : ''); hH.dataset.n = lv; }
      const goal = mE.lv || recBad ? '' : medSaid < 3 ? MN[medSaid + 1].toUpperCase() + ' AT ' + fmtN(mE.lim[medSaid]) : 'GOLD SCORE';   // 46h: the side games name the next medal's score in the corner
      const dGoal = day ? (dSaid < 3 ? (dSaid + 1) + (dSaid ? ' STARS AT ' : ' STAR AT ') + DSTAR[dSaid] : '3 STARS') : '';
      hC.textContent = day ? dGoal : patch || par ? goal : st.combo>1 ? 'COMBO '+st.combo+DOT+'x'+mult() : goal;   // Bunny Patch and the parade pay flat points: they no longer show a combo multiplier that did nothing
      barIn.style.width = (par ? Math.max(0, tl/PAR_T*100) : day ? (1 - left/DN)*100 : patch ? (1 - left/PN)*100 : king ? Math.max(0,kingT/14*100) : Math.min(100, st.whacks/need(st.level)*100)) + '%';
      barIn.style.background = king ? C.lavender : C.lime;
      ABIL.forEach(([id])=>{ const [x,t1,name] = abBtn[id], n = st.charges[id]||0; t1.textContent = name+' x'+n; x.dataset.n = n;
        x.style.background = n ? C.lime : 'rgba(43,33,24,.45)'; x.style.color = n ? C.forest : '#e6d3b3'; x.style.cursor = n ? 'pointer' : 'not-allowed'; x.firstChild.style.opacity = n ? 1 : .45; }); };
    const upTime = () => Math.max(.55, 1.45 - st.level*.08) * A.D(1.35,1,.78);
    const gapTime = () => Math.max(.26, 1.0 - st.level*.06) * A.D(1.3,1,.75);
    const show = (h,type,hp) => { const T = TYPES[type]; h.type = type; h.up = true; h.cracked = false;
      h.hp = hp || (type=='king' ? Math.round(4 + st.level/2.5) : type=='tank' ? st.level*10 : T.hp || 1);
      h.ttl = type=='king' ? 1.2 : type=='tank' ? st.level*2.5 : upTime()*(T.fast ? .55 : 1);
      h.pic.innerHTML = art(type, {d:-(holes.indexOf(h)*1.13).toFixed(2)}); h.m.style.transition = 'top .11s ease-out, transform .08s'; h.m.style.transform = ''; h.m.style.top = '3%';
      h.sign.style.display = 'none'; tagSet(h, type=='king' ? 'KING '+h.hp : type=='tank' ? 'TANK x'+h.hp : rush && type=='heart' ? '+TIME' : (T.tag||''));
      if (learn && !['bomb','heart','ice','king','tank'].includes(type)) setLabel(h,labelOf()); else h.label = null; };
    const hide = (h, bonk) => { const t = h.type; h.up = false; h.type = null; tagSet(h,''); h.sign.style.display = 'none';
      if (bonk && FUR[t]) { h.pic.innerHTML = art(t, {dizzy:1, cracked:t == 'helmet' || t == 'miner'}); h.m.style.transition = 'top .18s ease-in .09s, transform .08s'; }
      else h.m.style.transition = 'top .11s ease-out, transform .08s';
      h.m.style.top = '100%'; };
    const pick = () => { const lv = st.level, W = [['normal',learn?72:60],['gold',learn?10:9]];
      if (learn) { if (lv>=3) W.push(['speedy',12]); if (lv>=2 && st.lives<9) W.push(['heart',4]); }
      else if (lv>=2) W.push(['bomb',9+lv]); if (!learn) { if (lv>=3) W.push(['helmet',14],['ice',4]); if (lv>=4) W.push(['speedy',12]); if (lv>=6) W.push(['thief',8]);
      if (lv>=2 && st.lives<9) W.push(['heart',3]); }
      let r = Math.random()*W.reduce((a,x)=>a+x[1],0); for (const [t,wt] of W) { if ((r-=wt) < 0) return t; } return 'normal'; };
    const flashRed = () => { b.style.boxShadow = 'inset 0 0 0 6px '+C.red; setTimeout(()=>b.style.boxShadow='',220); };
    const loseLife = (n=1) => { let took = false; for (let k=0;k<n;k++) { if (st.shield>0) { st.shield--; say('SHIELD BLOCKED IT'); } else if (!A.immortal) { if (rush) tl -= 3; else st.lives--; took = true; } }
      st.combo = 0; A.sfx('bad'); flashRed(); if (took) shake(4); if (rush) { if (took) say((n*3) + ' SECONDS LOST'); } else if (st.lives<=0) end(); };
    const spawnKing = () => { const free = holes.filter(h=>!h.up); const h = free[Math.random()*free.length|0] || holes[4]; if (h.up) hide(h); show(h,'king'); king = h; kingT = 14; };
    const levelUp = () => { st.level++; st.whacks = 0; tankT = 3 + Math.random()*5; const gift = ['quake','freeze','shield'][Math.random()*3|0]; st.charges[gift]++;
      A.sfx('win'); sstat('whackLevel',st.level);
      if (!rush && st.level > (REC.lv || 0)) { const tb = medalOf(MED[0]), pb = mPts(); if ((REC.lv || 0) < 5 && st.level >= 5) fresh.pine = 1; REC.lv = st.level; fresh.lv = 1; const gm = gotMedal(MED[0], tb, pb); recSave(); if (gm) medBan(gm, MN[gm].toUpperCase() + ' MEDAL' + DOT + 'LEVEL ' + st.level); }
      if (st.level%5==0 && !learn) { spawnKing(); say(st.level==5 ? 'BOSS' + DOT + 'THE GOPHER KING' + DOT + '14 SECONDS' : 'THE GOPHER KING RETURNS'); }
      else say(NEWS[st.level] || ('LEVEL '+st.level+DOT+'+1 '+gift.toUpperCase())); };
    const whacked = (h,i) => { const T = TYPES[h.type], wasAns = learn && h.label!=null && h.label===prob.a; if (wasAns) { edu(true); setTimeout(newProb, 0); }
      st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo); if (pend && !rush) pend = null;   // a new game has its first bonk: from now on IT is the saved game
      if (!rush && st.combo > (REC.cb || 0)) { REC.cb = st.combo; fresh.cb = 1; }
      const pts = Math.round(T.pts * mult() * (1 + (st.level-1)*.1));
      if (h.type=='heart') { if (rush) { tl += 3; pop('+3 SECONDS',i,'#ffd0e8'); } else { st.lives = A.addLife(st.lives, api); pop('+1 LIFE',i,'#ffd0e8'); } A.sfx('coin'); }
      else if (h.type=='ice') { frozen = 3.5; pop('FREEZE',i,C.mint); A.sfx('coin'); }
      else if (h.type=='tank') { const bonus = 100*st.level; sstat('whackTank',1,'add'); if (!rush) { REC.t = (REC.t || 0) + 1; recSave(); } pop('+'+bonus,i,C.gold); A.sfx('win'); say('THE TANK MOLE IS DOWN' + DOT + (st.level*10)+' HELMETS' + DOT + '+'+bonus); st.score += bonus; swing(i,6); }
      else if (h.type=='king') { king = null; sstat('whackKing',1,'add'); if (!rush) { if (!(REC.k >= 1)) fresh.gold = 1; REC.k = (REC.k || 0) + 1; recSave(); } pop('+'+pts,i,C.gold); A.sfx('win'); say('THE KING IS BONKED' + DOT + '+'+pts); swing(i,6); }
      else { pop('+'+pts,i,h.type=='gold'?C.gold:C.lime); if (h.type=='gold') A.sfx('coin'); else bonkSound(); swing(i, h.type=='gold' ? 5 : 3); }
      st.score += pts; putScore(); const wasKing = h.type=='king'; hide(h, true);
      if (st.combo%15==0) { const gg = ['quake','freeze','shield'][Math.random()*3|0]; st.charges[gg]++; say(st.combo+' COMBO' + DOT + '+1 '+gg.toUpperCase()); }
      if (!king && !wasKing) { st.whacks++; if (st.whacks >= need(st.level)) levelUp(); } };
    function hit(i){ if (!running || !st || paused || readyT > 0) return; const h = holes[i];
      if (par) {   // 44u Gopher Parade: only the number that comes next counts; a wrong one sends the wave down, nothing else
        if (!h.up) { st.combo = 0; A.sfx('step'); swing(i,0); paint(); return; }
        if (h.label === wNext) { st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo); st.score++; pop('+1',i,C.lime); bonkSound(); swing(i,3); hide(h, true); wNext++;
          if (wNext > wN) { st.score += PAR_BONUS; wDone++; wBig = Math.max(wBig, wN); say('WAVE OF ' + wN + ' COUNTED' + DOT + '+' + PAR_BONUS); A.sfx('coin'); wN = Math.min(PAR_MAX, wN + 1); wGap = .45; }
          paint(); return; }
        const was = h.label; wMiss++; st.combo = 0; pop('NOT YET',i,'#ffb3ab'); say('THAT WAS ' + was + ', NOT ' + wNext + DOT + 'A NEW WAVE' + DOT + 'COUNT FROM 1'); A.sfx('bad'); holes.forEach(x => { if (x.up) hide(x); }); wN = Math.max(3, wN - 1); wGap = .8; paint(); return; }
      if (patch || day) { if (restT > 0) return;   // 42t Bunny Patch: its own small rules, none of the normal game's
        if (!h.up) { st.combo = 0; A.sfx('step'); swing(i,0); paint(); return; }
        if (h.type == 'bunny') { hide(h); restT = 1; pBump++; st.combo = 0; pop('A FRIEND!',i,'#ffb3ab'); say('SORRY, BUNNY' + DOT + 'THE MALLET RESTS FOR 1 SECOND'); try { A.tone(520,.09,'sine',.07); A.tone(390,.16,'sine',.07,.09); } catch(e) { A.sfx('bad'); } grid.style.opacity = .55; paint(); return; }
        if (h.type == 'miner' && h.hp > 1) { h.hp--; A.sfx('hit'); swing(i,1); h.m.style.transform = 'scale(.9)'; setTimeout(()=>h.m.style.transform='',90); h.cracked = true; h.pic.innerHTML = art('miner',{cracked:1}); tagSet(h,'1 MORE'); h.ttl = Math.max(h.ttl,.55); paint(); return; }
        const pts = DPTS[h.type] || 1; st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo); st.score += pts; pop('+'+pts,i,h.type=='gold'?C.gold:C.lime);
        if (h.type == 'gold') A.sfx('coin'); else bonkSound(); swing(i, h.type=='gold' || h.type=='miner' ? 5 : 3); hide(h, true); paint(); return; }
      if (!h.up) { if (st.combo) { if (st.combo >= 5) pop('COMBO LOST',i,'#ffb3ab'); st.combo = 0; A.sfx('step'); } swing(i,0); paint(); return; }
      const T = TYPES[h.type];
      if (learn && h.label!=null && h.label!==prob.a) { hide(h); pop('NOT THAT ONE',i,'#ffb3ab'); edu(false); say('NOT QUITE' + DOT + A.solved(prob)); loseLife(); paint(); return; }
      if (learn && h.label!=null) h.hp = 1;
      if (T.bomb) { hide(h); pop('BOOM',i,C.red); loseLife(); paint(); return; }
      h.hp--;
      if (h.hp>0) { A.sfx('hit'); swing(i,1); h.m.style.transform = 'scale(.9)'; setTimeout(()=>h.m.style.transform='',90);
        if (h.type=='helmet') { h.cracked = true; h.pic.innerHTML = art('helmet',{cracked:1}); tagSet(h,'CRACKED'); h.ttl = Math.max(h.ttl,.5); }
        if (h.type=='tank') { tagSet(h,'TANK x'+h.hp); if (h.hp%10==0) pop(h.hp+' TO GO',i,'#e6ecea'); }
        if (h.type=='king') { const hp = h.hp, free = holes.filter(x=>!x.up); if (free.length) { hide(h); const n = free[Math.random()*free.length|0]; show(n,'king',hp); king = n; } else tagSet(h,'KING '+hp); }
        paint(); return; }
      whacked(h,i); paint(); }
    function use(id){ if (!running || !st || patch || par || day || paused || readyT > 0 || !(st.charges[id]>0)) return; st.charges[id]--; A.sfx('coin');
      if (id=='quake') { shake(5);
        holes.forEach((h,i)=>{ if (!h.up || TYPES[h.type].bomb || (learn && h.label!=null && h.label!==prob.a)) return; if (h.type=='king') { h.hp = Math.max(1,h.hp-2); tagSet(h,'KING '+h.hp); } else if (h.type=='tank') { h.hp = Math.max(1,h.hp-10); tagSet(h,'TANK x'+h.hp); } else { h.hp = 1; hit(i); } }); say('QUAKE!'); }
      if (id=='freeze') { frozen = 4; say('FROZEN SOLID' + DOT + '4 SECONDS'); }
      if (id=='shield') { st.shield += 3; say('SHIELD UP' + DOT + 'BLOCKS THE NEXT 3 LOST LIVES'); }
      paint(); }
    run.use = use;
    G = { holes, show, hide, hit, use, get:() => ({rush, patch, par, day, digKey, plan, dT, dI, dStar, dSaid, dHalf, said:said.slice(), sayQ:sayQ.slice(), sayNow, sayN, wN, wNext, wGap, wBig, wDone, wMiss, cur, left:(day ? plan.length - dI : pq.length) + holes.filter(h=>h.up).length, pq:pq.slice(), restT, pBump, tl, ans:prob ? prob.a : null, frozen, king:!!king, kingT, spawnT, tankT, fx:{...fxN}, pops:pops.slice(), msg:msg.textContent, learn}),
      set:o => { if (o.dT != null) dT = o.dT; if (o.dI != null) dI = o.dI; if (o.sayMin != null) sayMin = o.sayMin; if (o.say) say(o.say); if (o.wN != null) wN = o.wN; if (o.wGap != null) wGap = o.wGap; if (o.wave) wave(); if (o.pq) pq = o.pq.slice(); if (o.restT != null) restT = o.restT; if (o.ttl != null) holes.forEach(h => { if (h.up) h.ttl = o.ttl; }); if (o.tl != null) tl = o.tl; if (o.spawnT != null) spawnT = o.spawnT; if (o.tankT != null) tankT = o.tankT; if (o.frozen != null) frozen = o.frozen; if (o.lives != null) st.lives = o.lives; if (o.level != null) st.level = o.level; if (o.whacks != null) st.whacks = o.whacks; if (o.combo != null) st.combo = o.combo; if (o.shield != null) st.shield = o.shield; if (o.clear) { holes.forEach(h => { if (h.up) hide(h); }); king = null; } if (o.kingT != null) kingT = o.kingT; if (o.king) spawnKing(); paint(); } };
    running = true; paint();
    if (day) say('DAILY DIG' + DOT + DN + ' VISITORS' + DOT + 'THE SAME ALL DAY'); else if (par) say('GOPHER PARADE' + DOT + PAR_T + ' SECONDS' + DOT + 'BONK THEM IN COUNTING ORDER'); else if (patch) say('BUNNY PATCH' + DOT + PN + ' VISITORS' + DOT + 'LEAVE THE BUNNIES ALONE'); else if (rush) say('RUSH' + DOT + '60 SECONDS' + DOT + 'NO LIVES'); else if (init && init.level) say('WELCOME BACK' + DOT + 'LEVEL '+st.level); else showProb();
    let pt = 0;
    offL = A.loop(dt=>{ A.mood(() => ({danger: !!(st && !patch && !day && (rush || par ? tl < 10 : st.lives==1)), boss: !!king})); if (!running) return;
      if (paused) return; if (readyT > 0) { readyT -= dt; if (readyT <= 0 && readyEl) { readyEl.remove(); readyEl = null; } return; }
      if (par) { tl -= dt; if (tl <= 0) { tl = 0; paint(); endParade({wBig, wDone, wMiss}); return; }
        if (wGap > 0) { wGap -= dt; if (wGap <= 0) wave(); }
        pt += dt; if (pt>.2) { pt = 0; b.dataset.fx = fxOn() ? '1' : '0'; paint(); } return; }
      if (day) { if (restT > 0) { restT -= dt; if (restT <= 0) grid.style.opacity = 1; }
        dT += dt; while (dI < plan.length && plan[dI].t <= dT) { const q = plan[dI++], h = holes[q.h]; if (h.up) hide(h); show(h, q.k); h.ttl = q.ttl; }
        if (!dHalf && dI >= Math.ceil(DN/2)) { dHalf = 1; say(pBump ? 'HALF WAY' : 'HALF WAY' + DOT + 'NO BUNNY BUMPED'); try { A.tone(560, .09, 'triangle', .06); if (!pBump) A.tone(740, .12, 'triangle', .06, .1); } catch(x) {} }   // 50v
        for (let i=0;i<9;i++) { const h = holes[i]; if (!h.up) continue; h.ttl -= dt; if (h.ttl <= 0) hide(h); }
        if (dI >= plan.length && !holes.some(h=>h.up)) { paint(); endDaily(pBump, digKey); return; }
        pt += dt; if (pt>.2) { pt = 0; b.dataset.fx = fxOn() ? '1' : '0'; paint(); } return; }
      if (patch) { if (restT > 0) { restT -= dt; if (restT <= 0) grid.style.opacity = 1; }
        const prog = 1 - pq.length/PN; spawnT -= dt;
        if (spawnT <= 0 && pq.length) { const free = holes.filter(h=>!h.up); if (free.length > 6) { const h = free[Math.random()*free.length|0]; show(h, pq.pop()); h.ttl = 1.3 - .45*prog; spawnT = .62 - .2*prog; } else spawnT = .08; }
        for (let i=0;i<9;i++) { const h = holes[i]; if (!h.up) continue; h.ttl -= dt; if (h.ttl <= 0) hide(h); }
        if (!pq.length && !holes.some(h=>h.up)) { paint(); endPatch(pBump); return; }
        pt += dt; if (pt>.2) { pt = 0; b.dataset.fx = fxOn() ? '1' : '0'; paint(); } return; }
      if (rush && frozen <= 0) { tl -= dt; if (tl <= 0) { tl = 0; paint(); endRush(); return; } }   // the Rush clock stands still while the field is frozen
      if (frozen>0) { frozen -= dt; grid.style.filter = 'hue-rotate(150deg) saturate(.75) brightness(1.08)'; if (frozen<=0) grid.style.filter = ''; }
      else {
        spawnT -= dt; const upN = holes.filter(h=>h.up && h.type!='king' && h.type!='tank').length, maxUp = Math.min(5, 1 + Math.floor(st.level/2));
        if (spawnT<=0) { spawnT = gapTime()*(king?1.5:1); if (upN<maxUp) { const free = holes.filter(h=>!h.up); if (free.length) show(free[Math.random()*free.length|0], pick()); } }
        for (let i=0;i<9;i++) { const h = holes[i]; if (!running) return; if (!h.up) continue; h.ttl -= dt; if (h.ttl>0) continue;
          if (h.type=='king') { const free = holes.filter(x=>!x.up), hp = h.hp; if (free.length) { hide(h); const n = free[Math.random()*free.length|0]; show(n,'king',hp); king = n; } else h.ttl = 1.2; continue; }
          const T = TYPES[h.type]; if (h.type=='tank') { const left = h.hp; hide(h); pop('HE GOT AWAY',i,'#e6ecea'); say('THE TANK MOLE WADDLED OFF' + DOT + left+' HELMETS LEFT'); paint(); continue; } hide(h);
          if (T.thief) { const lost = Math.min(st.score, 50*st.level); st.score -= lost; putScore(); pop('-'+lost,i,'#d9b8ff'); A.sfx('bad'); st.combo = 0; }
          else if (T.esc && !learn) { pop('MISSED',i,'#ffb3ab'); loseLife(); }
          else if (learn && h.label===prob.a) st.combo = 0;
          paint(); }
        if (tankT>0 && !learn) { tankT -= dt; if (tankT<=0) { const free = holes.filter(x=>!x.up); if (free.length) { show(free[Math.random()*free.length|0],'tank'); say('A TANK MOLE APPEARS' + DOT + (st.level*10)+' HELMETS' + DOT + (st.level*2.5)+' SECONDS'); } else tankT = 1; } }
        if (king && running) { kingT -= dt; if (kingT<=0) { hide(king); king = null; say('THE KING ESCAPED' + DOT + '2 LIVES LOST'); loseLife(2); if (rush && running) say('THE KING ESCAPED' + DOT + '6 SECONDS LOST'); } }
      }
      pt += dt; if (pt>.2) { pt = 0; b.dataset.fx = fxOn() ? '1' : '0'; paint(); }
    });
  };
  const end = () => { running = false; if (offL) { offL(); offL = null; } const s = st; st = null; pend = null;
    stat(api,'whackCombo',s.bestCombo); A.sfx('over'); api.over(s.score);
    REC.g = (REC.g || 0) + 1; if (s.score > (REC.sc || 0)) { REC.sc = s.score; fresh.sc = 1; } recSave();
    const best = [fresh.sc && 'score', fresh.lv && 'level', fresh.cb && 'combo'].filter(Boolean), nm = [fresh.pine && 'Pine', fresh.gold && 'Gold'].filter(Boolean);
    const F = {best, nm}; lastEnd = F;
    clearTimeout(endTo); endTo = setTimeout(()=>screen('OUT OF LIVES', ['Level '+s.level+DOT+A.fmt(s.score)+' points'+DOT+'best combo '+s.bestCombo, best.length ? 'New best on this device: ' + best.join(', ') + '.' : '', nm.length ? 'New mallet: ' + nm.join(' and ') + '. Pick it in How to play.' : ''].concat(endMedLines(MED[0])), [['Play again',()=>run()],rushBtn(),['How to play',()=>openHelp()],patchBtn(),parBtn(),digBtn()], 700, MED[0]), 450); };
  let lastEnd = null, lastBan = '';
  // ---- Rush (40n): 60 seconds, no lives. Its own best score (REC.rb); it pays no tickets, reports no score or stats, and is never the saved game ----
  const rushOpen = () => (REC.lv || 0) >= 3;
  const rushBtn = () => rushOpen() ? ['Rush: 60 seconds',()=>run(null,true)] : ['Rush: reach level 3',()=>{ A.sfx('bad'); }];
  const endRush = () => { running = false; if (offL) { offL(); offL = null; } const s = st; st = null; A.sfx('over');
    const tb = medalOf(MED[1]), pb0 = mPts(); REC.rg = (REC.rg || 0) + 1; const nb = s.score > (REC.rb || 0); if (nb) REC.rb = s.score; gotMedal(MED[1], tb, pb0); recSave(); lastEnd = {rush:1, score:s.score, nb};
    clearTimeout(endTo); endTo = setTimeout(()=>screen('TIME IS UP', ['Rush'+DOT+A.fmt(s.score)+' points'+DOT+'best combo '+s.bestCombo, nb ? 'A new best Rush score on this device.' : 'Best Rush score: ' + A.fmt(REC.rb || 0) + '.', 'Rush pays no tickets.'].concat(endMedLines(MED[1])), [['Rush again',()=>run(null,true)],['Normal game',()=>run()],['How to play',()=>openHelp()]], 700, MED[1]), 450); };
  // ---- Bunny Patch (42t): 40 visitors, no lives, no clock. Own records (REC.pb, pg, pc); it pays nothing, reports nothing and is never the saved game ----
  const patchOpen = () => (REC.g || 0) >= PATCH_NEED;
  const patchBtn = () => patchOpen() ? ['Bunny Patch',()=>run(null,'patch')] : ['Bunny Patch: play 3 games',()=>{ A.sfx('bad'); openHelp(1); }];
  const endPatch = bump => { running = false; if (offL) { offL(); offL = null; } const s = st; st = null; A.sfx('win');
    const had = malOpen('carrot'), tb = medalOf(MED[2]), pb0 = mPts(); REC.pg = (REC.pg || 0) + 1; const nb = s.score > (REC.pb || 0); if (nb) REC.pb = s.score; if (!bump) REC.pc = (REC.pc || 0) + 1; const nm = !had && malOpen('carrot'); gotMedal(MED[2], tb, pb0); recSave(); lastEnd = {patch:1, score:s.score, nb, bump, nm};
    clearTimeout(endTo); endTo = setTimeout(()=>screen('PATCH DONE', ['Bunny Patch'+DOT+s.score+' of '+PMAX+' points'+DOT+(bump ? (bump == 1 ? '1 bunny bumped' : bump+' bunnies bumped') : 'no bunny bumped'), nb ? 'A new best round on this device.' : 'Best round: ' + (REC.pb || 0) + '.', nm ? 'New mallet: Carrot. Pick it in How to play.' : '', 'Bunny Patch pays no tickets.'].concat(endMedLines(MED[2])), [['Patch again',()=>run(null,'patch')],['Normal game',()=>run()],['How to play',()=>openHelp(1)]], 700, MED[2]), 450); };
  // ---- Gopher Parade (44u): 45 seconds, bonk in counting order. Own records (REC.qb, qg, qw); it pays nothing, reports nothing and is never the saved game ----
  const parOpen = () => (REC.pg || 0) >= PAR_NEED;
  const parBtn = () => parOpen() ? ['Gopher Parade',()=>run(null,'parade')] : ['Gopher Parade: play 2 patches',()=>{ A.sfx('bad'); openHelp(2); }];
  const endParade = w => { running = false; if (offL) { offL(); offL = null; } const s = st; st = null; A.sfx('win');
    const had = malOpen('party'), tb = medalOf(MED[3]), pb0 = mPts(); REC.qg = (REC.qg || 0) + 1; const nb = s.score > (REC.qb || 0); if (nb) REC.qb = s.score; if (w.wBig > (REC.qw || 0)) REC.qw = w.wBig; const nm = !had && malOpen('party'); gotMedal(MED[3], tb, pb0); recSave(); lastEnd = {parade:1, score:s.score, nb, nm, w};
    clearTimeout(endTo); endTo = setTimeout(()=>screen('PARADE OVER', ['Gopher Parade'+DOT+s.score+' points'+DOT+(w.wDone == 1 ? '1 wave counted' : w.wDone+' waves counted'), nb ? 'A new best parade on this device.' : 'Best parade: ' + (REC.qb || 0) + '.', nm ? 'New mallet: Party. Pick it in How to play.' : '', 'Gopher Parade pays no tickets.'].concat(endMedLines(MED[3])), [['Parade again',()=>run(null,'parade')],['Normal game',()=>run()],['How to play',()=>openHelp(2)]], 700, MED[3]), 450); };
  // ---- Daily Dig (48l): one layout a day. Own records (REC.dd the day, ds / db today's stars and best, dg days dug, dt stars in all, d3 three-star days, dh best ever, dn digs); it pays nothing, reports nothing and is never the saved game ----
  const digOpen = () => (REC.qg || 0) >= DIG_NEED;
  const digBtn = () => digOpen() ? ['Daily Dig',()=>run(null,'daily')] : ['Daily Dig: play a parade',()=>{ A.sfx('bad'); openHelp(4); }];
  const endDaily = (bump, key) => { running = false; if (offL) { offL(); offL = null; } const s = st; st = null; A.sfx('win');
    const stars = digStars(s.score), same = REC.dd == key, oS = same ? +REC.ds || 0 : 0, oB = same ? +REC.db || 0 : 0;
    const hadL = malOpen('lantern');
    if (!same) { REC.dk = REC.dd && REC.dd == ydayOf(key) ? Math.max(1, +REC.dk || 1) + 1 : 1; if (REC.dk > (+REC.dx || 0)) REC.dx = REC.dk;   // 50v: days in a row
      REC.dd = key; REC.dg = (REC.dg || 0) + 1; REC.ds = 0; REC.db = 0; }
    const nb = s.score > oB; if (nb) REC.db = s.score; const ns = stars > oS; if (ns) { REC.dt = (REC.dt || 0) + stars - oS; if (stars == 3) REC.d3 = (REC.d3 || 0) + 1; REC.ds = stars; }
    if (s.score > (REC.dh || 0)) REC.dh = s.score; REC.dn = (REC.dn || 0) + 1; const nmL = !hadL && malOpen('lantern'); recSave(); lastEnd = {daily:1, score:s.score, stars, nb, ns, bump, key, nmL, row:digRow()};
    if (ns) { try { A.tone(660, .12, 'triangle', .08); A.tone(880, .2, 'triangle', .08, .13); } catch(x) {} }
    const best = Math.max(stars, oS);
    clearTimeout(endTo); endTo = setTimeout(()=>screen('DIG DONE', ['Daily Dig'+DOT+s.score+' of '+DMAX+' points'+DOT+(bump ? (bump == 1 ? '1 bunny bumped' : bump+' bunnies bumped') : 'no bunny bumped'), starRow(stars, 34), ns ? (stars == 1 ? 'One star' : stars == 2 ? 'Two stars' : 'Three stars') + ' for today, new.' : nb ? 'A new best for today.' : 'Best today: ' + (REC.db || 0) + '.', best < 3 ? (best == 0 ? 'One star' : best == 1 ? 'Two stars' : 'Three stars') + ' at ' + DSTAR[best] + ' points.' : 'You hold all three stars of today.', nmL ? 'New mallet: Lantern. Pick it on the Daily page.' : '', linkLine(rowTxt(), 4), 'The same dig all day, a new one tomorrow. It pays no tickets.'], [['Dig again',()=>run(null,'daily')],['Normal game',()=>run()],['How to play',()=>openHelp(4)]], 700), 450); };
  const offK = A.keys(e=>{ if (card) return; const k = String(e.key).toLowerCase();
    if (running && paused) { if ((e.key == 'Enter' || e.key == ' ') && !e.repeat) { e.preventDefault(); unpause(); } else if (k == 'l' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) leave(); return; }
    if (running && e.key == 'Enter') { e.preventDefault(); if (!e.repeat) pause(); return; }
    if (running && run.key && run.key(e)) return;
    if (scr && !running) { if ((e.key == 'Enter' || e.key == ' ') && !e.repeat && performance.now() >= scrAt && scrGo) { scrGo(); }
      else if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && performance.now() >= scrAt) { const re = {h:/^How to play/, b:/^Bunny Patch|^Patch again/, g:/^Gopher Parade|^Parade again/, d:/^Daily Dig|^Dig again/}[k], x = re && scrB.find(q => re.test(q[0])); if (x) x[1](); }   // 44u: H, B and G press the screen's own buttons (none is an arcade-wide key)
      return; }
    const id = {q:'quake','1':'quake',w:'freeze','2':'freeze',e:'shield','3':'shield'}[k]; if (id && running && !e.repeat && run.use) run.use(id); });
  api.snap && api.snap(()=> pend ? pend : running && st && !inRush ? {level:st.level,score:st.score,lives:st.lives,whacks:st.whacks,charges:st.charges,shield:st.shield,bestCombo:st.bestCombo} : null);
  A._dbg = A._dbg || {}; A._dbg.whack = { gp:() => Object.assign({run:running, inRush, mode, paused, readyT, pauseEl:!!pauseEl, readyEl:!!readyEl, patchOpen:patchOpen(), parOpen:parOpen(), digOpen:digOpen(), DN, DMAX, DSTAR, DIG_NEED, dayKey:dayKey(), LANTERN_NEED, yday:ydayOf(dayKey()), digRow:digRow(), digLong:digLong(), leftOf, sureAt, PAR_T, PAR_NEED, PARTY_NEED, PAR_MAX, PAR_BONUS, helpPage, PN, PATCH_NEED, CARROT_NEED, PMAX, rushOpen:rushOpen(), scr:!!scr, scrTxt:scr ? scr.textContent : '', card:!!card, rec:REC, recBad, pend:!!pend, touch:TOUCH, mal:malNow(), lastEnd, corner:(document.querySelector('[data-gp=wk-combo]') || {}).textContent || '', MED, STAR_NEED, med:MED.map(medalOf), mpts:mPts(), newMd, starNew, medSaid, lastBan, mline:MED.map(medLine),
      st:st && {level:st.level,score:st.score,lives:st.lives,whacks:st.whacks,charges:{...st.charges},shield:st.shield,bestCombo:st.bestCombo,combo:st.combo},
      holes:G && running ? G.holes.map(h => ({up:h.up, type:h.type, hp:h.hp, label:h.label, tag:h.tagEl.textContent})) : []}, G && running ? G.get() : {}),
    show:(i,t,hp) => G.show(G.holes[i],t,hp), hit:i => G.hit(i), set:o => G.set(o), use:id => G.use(id), help:pg => openHelp(pg), pause, unpause, blur:onBlur, vis:onVis, patch:() => run(null,'patch'), parade:() => run(null,'parade'), daily:() => run(null,'daily'), rush:() => run(null,true), leave, plan:k => digPlan(k), snapNow:() => pend ? pend : running && st && !inRush ? {level:st.level,score:st.score,lives:st.lives,whacks:st.whacks,charges:st.charges,shield:st.shield,bestCombo:st.bestCombo} : null,
    setM:o => { if (o.pauseAt != null) pauseAt = o.pauseAt; if (o.readyT != null) readyT = o.readyT; if (o.rec) { Object.assign(REC, o.rec); recSave(); } if (o.score != null && st) { st.score = o.score; } } };
  field();
  if (R && R.level) screen('WELCOME BACK', ['Level '+R.level+DOT+A.fmt(R.score||0)+' points'+DOT+(R.lives == 1 ? '1 life left' : R.lives+' lives left')], [['Resume',()=>run(R)],['New game',()=>run()],['How to play',()=>openHelp()]]);
  else startScreen();
  return ()=>{ if (st && !inRush) stat(api,'whackCombo',st.bestCombo); recSave(); running = false; if (offL) offL(); offK(); clearTimeout(sayTo); clearTimeout(endTo); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); try { delete A._dbg.whack; } catch(e) {} };
}});

// ================= TRAILHEAD DEFENSE (tower defense) =================
// Trailhead Defense lives in games-td.js now (bigger maps, more towers, one fast canvas).

// ================= CRITTER CROSSING (frogger-style) =================
A.register('crossing', { mount(host, api){
  // 39f (Games Polish, lap 1): the canvas sits in a wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp = 'cx-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap, 480, 480), T = 40; c.style.touchAction = 'none';
  const DENX = [48,144,240,336,432];
  const learn0 = !!(A.edu && A.edu.on); let learn = learn0, prob = null, denLab = [];   /* 41o: no questions on Train Tracks */
  const newProb = () => { if (!learn) return; prob = A.problem(); const open = [0,1,2,3,4].filter(i=>!dens[i]);
    const opts = [prob.a, ...A.moreChoices(prob,8).filter(x=>x!==prob.a)].slice(0,open.length).sort(()=>Math.random()-.5); denLab = []; open.forEach((d,k)=>denLab[d]=opts[k]); };
  let st='ready', level=1, score=0, lives=3, dens=[0,0,0,0,0], px=240, pr=11, furthest=11, lanes=[], deadT=0, deadMsg='', time=0, shieldN=0, slowT=0, pickup=null, fly=null, flyT=4, resumed=false, banner=null, hopA=0;

  // ---- 39f (Games Polish, lap 1): records, critter looks, pops, banners that wait their turn ----
  const INK = '#2B2A26', CREAM = '#FBF7EE', GOLD = '#E2B84A', TAU = Math.PI*2, TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const HB = {x:w/2 - 78, y:h/2 + 74, w:156, h:40};       /* the How to play button on the start and end screens */
  // records live on this device only (like wl-2048-rec). Nothing in them ever goes down.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-cross-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-cross-rec', JSON.stringify(REC)); } catch(e) {} };
  const SK = [{k:'plain', n:'Green', need:0}, {k:'spots', n:'Spotted', need:1000}, {k:'lily', n:'Lily Hat', need:3000}, {k:'star', n:'Gold Star', need:7000}, {k:'cap', n:'Conductor', need:0, rail:1}, {k:'band', n:'Headband', need:0, dash:1}, {k:'crown', n:'Crown', need:0, crown:1}];   /* critter looks, earned by your best score (41o: Conductor by finishing a Train Tracks level) */
  const skOpen = e => e.crown ? crownHas() : e.dash ? rn('dd') >= DASH_LOOK : e.rail ? rn('rv') >= 1 : rn('bs') >= e.need;
  const skNow = () => { const e = SK.find(x => x.k == REC.sk); return e && skOpen(e) ? e.k : 'plain'; };
  let pops = [], sparks = [], banQ = [], shT = 0, overT = 0, crossed = 0, flies = 0, lostN = 0, newSk = '', newBest = false, best0 = 0, helpOpen = false, helpEl = null, bgC = null, face = 0, hox = 0, hoy = 0, resp = false, dfx = null, denT = [0,0,0,0,0];
  // ---- 41o (Games Polish, lap 2): Train Tracks (a second map, own records, never reaches the arcade score), a pause, a checked save, splashes and dust ----
  let mode = 'c', paused = false, badSnap = null, helpPage = 0, warnT = {}, puffs = [], bgKind = '';
  const RB = {x:w/2 - 78, y:h/2 + 122, w:156, h:40};       /* the Train Tracks button under How to play */
  const PB = {x:140, y:11*T + 7, w:26, h:26};             /* the pause button next to the score */
  // ---- 43n (Games Polish, lap 3): Sunset Dash (mode 'd': the road against a clock, no lives, own records, never the arcade score), H / Enter keys, card buttons by keyboard, ripples ----
  const DASH_T = 75, DASH_SET = 15, DASH_NEED = 15, DASH_LOOK = 5;   /* seconds at the start, seconds for a full set of dens, road dens that open the mode, dens in one dash for the Headband */
  let dashT = 0, rip = [];
  const DB = {x:w/2 - 78, y:h/2 + 168, w:156, h:36};      /* the Sunset Dash button under Train Tracks */
  // ---- 45h (Games Polish, lap 4): medals for Sunset Dash and Train Tracks (read from the records players already have), the Crown look, dusk in the dash, Tab stays in the card, H closes it ----
  const DMED = [5, 8, 12], RMED = [2, 3, 5], MEDN = ['', 'Bronze', 'Silver', 'Gold'], MEDC = ['', '#C98A5A', '#C9C4B6', GOLD];   /* dens in one dash / highest Train Tracks level reached */
  const medD = () => DMED.filter(n => rn('dd') >= n).length, medR = () => RMED.filter(n => rn('rl') >= n).length, medNow = () => mode == 'd' ? medD() : mode == 'r' ? medR() : 0, crownHas = () => medD() >= 3 || medR() >= 3;
  let medUp = 0;
  const medCheck = (m0, c0) => { const m1 = medNow(); if (m1 <= m0) return; medUp = m1; say(MEDN[m1].toUpperCase() + ' MEDAL', mode == 'd' ? DMED[m1 - 1] + ' dens in one dash' : 'Level ' + RMED[m1 - 1] + ' on Train Tracks', 2.2); A.tone(784, .12, 'triangle', .05);
    if (!c0 && crownHas()) { REC.sk = 'crown'; newSk = 'Crown'; say('NEW LOOK: CROWN'); } ptsNews(); saveRec(); };
  const duskK = () => mode == 'd' ? Math.max(0, Math.min(1, 1 - dashT/DASH_T)) : 0;   /* 0 = full sun, 1 = the sun is down */
  const dashOpen = () => rn('d') >= DASH_NEED;
  const showDB = () => showRB() && mode == 'c';
  const MN = () => mode == 'r' ? 'Train Tracks  \u00b7  ' : mode == 'd' ? 'Sunset Dash  \u00b7  ' : '';
  const railOpen = () => rn('lv') >= 1 || rn('bl') >= 2;  /* level 1 of Critter Crossing finished once */
  const bk = () => mode == 'r' ? 'rb' : mode == 'd' ? 'db' : 'bs';
  const sc = () => { if (mode == 'c') api.score(score); };
  const showRB = () => st == 'dead' || (st == 'ready' && !resumed);
  const say = (txt, sub, t, must) => { const b = {t:t || 1.4, txt, sub}; if (banner && banner.t > 0) { if (banQ.length < (must ? 9 : 5)) banQ.push(b); } else banner = b; };   /* 47d: the queue holds five (was three); a `must` banner is kept even behind a full queue */
  const pop = (x, y, txt, col, life, big) => { pops.push({x:Math.max(40, Math.min(w - 40, x)), y:Math.max(16, y), txt, col:col || CREAM, life:life || .9, big:!!big}); if (pops.length > 8) pops.shift(); };
  // ---- 47d (Games Polish, lap 5): six medals read from the records players already have, a Medals page, Hedge Lanterns for 6 medal points, Give up on the pause screen of the two side games ----
  const MDS = [{k:'bs', n:'High Hopper', lab:'Best score', lim:[1500, 4000, 8000]}, {k:'bl', n:'Level Climber', lab:'Highest level', lim:[2, 4, 6]}, {k:'d', n:'Den Finder', lab:'Dens reached', lim:[15, 50, 150]}, {k:'f', n:'Firefly Friend', lab:'Fireflies caught', lim:[3, 10, 25]},
    {k:'dd', n:'Sunset Dasher', lab:'Most dens in one dash', lim:DMED, side:'d'}, {k:'rl', n:'Train Hopper', lab:'Highest Train Tracks level', lim:RMED, side:'r'}];   /* the last two are lap 4's medals, counted here too */
  const LAMP_NEED = 6, mdOf = e => recBad ? 0 : e.lim.filter(n => rn(e.k) >= n).length, mdOn = e => e.side == 'd' ? dashOpen() : e.side == 'r' ? railOpen() : true, mPts = () => MDS.reduce((a2, e) => a2 + mdOf(e), 0);
  const lampOpen = () => mPts() >= LAMP_NEED, lampNow = () => lampOpen() && REC.hl !== 0;
  let md0 = MDS.map(mdOf), pts0 = mPts(), lampOn = lampNow(), newMd = '', newMdN = 0, lampNew = false, gave = false;   /* md0 / pts0: what was already earned when the game opened, so old bests are never announced */
  const GB = {x:w/2 - 78, y:h/2 + 122, w:156, h:40};       /* the Give up pill on the pause screen of Train Tracks and Sunset Dash */
  const ptsNews = () => { const p1 = mPts(); if (pts0 < LAMP_NEED && p1 >= LAMP_NEED && REC.hl == null) { REC.hl = 1; lampNew = true; say('HEDGE LANTERNS ARE LIT', LAMP_NEED + ' medal points: see the Medals page', 2.4, true); } if (pts0 < AUT_NEED && p1 >= AUT_NEED && REC.au == null) { REC.au = 1; autNew = true; say('AUTUMN ROAD', AUT_NEED + ' medal points: see the Medals page', 2.4, true); } if (p1 > pts0) pts0 = p1; lampOn = lampNow(); autOn = autNow(); };
  const medNews = () => { if (mode != 'c') return; let any = false; MDS.forEach((e, i) => { if (e.side) return; const t = mdOf(e); if (t > md0[i]) { md0[i] = t; any = true; newMd = MEDN[t] + ' medal: ' + e.n; newMdN++; say(MEDN[t].toUpperCase() + ' MEDAL: ' + e.n.toUpperCase(), e.lab + ': ' + A.fmt(e.lim[t - 1]), 2.2); } }); if (any) { A.tone(784, .12, 'triangle', .05); ptsNews(); saveRec(); } };
  // ---- 49s (Games Polish, lap 6): Give up is asked twice, CLOSE CALL on the road and the tracks, the Autumn Road ground for 12 medal points (leaves, pumpkins, drifting leaves) ----
  let arm = 0, closeN = 0, closeT = 0, autNew = false;
  const AUT_NEED = 12, autOpen = () => mPts() >= AUT_NEED, autNow = () => autOpen() && REC.au !== 0;
  let autOn = autNow();
  // was something about to hit the critter where it stands? (only on the road and the tracks; the gap grows with the speed)
  const closeAt = () => { if (pr < 7 || pr > 10) return false; const l = laneOf(pr); if (!l) return false; const v = l.sp*(slowT > 0 ? .5 : 1)*(1 - .1*A.U('slow')), gap = Math.max(14, v*.12);
    return l.objs.some(o => { const d = l.dir > 0 ? (px - 12) - (o.x + o.len*T - 3) : (o.x + 3) - (px + 12); return d >= 0 && d < gap; }); };
  const gbShow = () => st == 'ready' && resumed && paused && mode != 'c';
  // Give up ends a side game from its pause screen. It counts nothing: no finished game, and the records made so far stay as they are.
  const giveUp = () => { if (!gbShow() || overT > 0 || helpOpen) return false; if (arm <= 0) { arm = 3; A.sfx('blip'); return false; }   /* 49s: asked twice, the second press within 3 s */ arm = 0; gave = true; st = 'dead'; paused = false; resumed = false; overT = .7; dfx = null; A.sfx('blip'); return true; };
  const track0 = () => { if (mode == 'd') { if (score > rn('db')) { REC.db = score; if (best0 > 0 && !newBest) { newBest = true; say('NEW BEST SCORE'); } else if (!best0) newBest = true; } return; }
    if (mode == 'r') { if (level > rn('rl')) REC.rl = level; if (score > rn('rb')) { REC.rb = score; if (best0 > 0 && !newBest) { newBest = true; say('NEW BEST SCORE'); } else if (!best0) newBest = true; } return; }
    if (level > rn('bl')) REC.bl = level;
    if (score > rn('bs')) { const b4 = rn('bs'); REC.bs = score; if (best0 > 0 && !newBest) { newBest = true; say('NEW BEST SCORE'); } else if (!best0) newBest = true;
      const ne = SK.filter(e => !e.rail && e.need > b4 && e.need <= score).pop(); if (ne) { REC.sk = ne.k; newSk = ne.n; say('NEW LOOK: ' + ne.n.toUpperCase()); saveRec(); } } };
  const track = () => { track0(); medNews(); };
  // the hooks below are called from the old rule lines. They only count, draw and play a sound.
  const onShield = () => { pop(px, pr*T + 6, 'SHIELD POPPED', '#BFE3EE', 1.1); };
  const onLost = m => { lostN++; dfx = {x:px, r:pr, m, t:0}; if (!A.lowFx && (m == 'SPLAT' || m == 'CHOMP' || m == 'TOOT TOOT')) shT = .3;
    if (!A.lowFx && pr >= 1 && pr <= 5) for (let k = 0; k < 8; k++) sparks.push({x:px, y:pr*T + T/2, vx:(Math.random() - .5)*130, vy:-50 - Math.random()*80, g:330, t:.55, col:'#BFE3EE'}); if (pr >= 1 && pr <= 5) A.tone(150, .16, 'sine', .05);
    if (lives > 0 && mode != 'd') pop(w - 70, 11*T - 2, lives == 1 ? 'LAST LIFE' : lives + ' LIVES LEFT', '#F3C2B8', 1.5); saveRec(); };
  const onDen = (i, bonus) => { const m0 = medNow(), c0 = crownHas(); crossed++; if (mode == 'r') REC.rd = rn('rd') + 1; else if (mode == 'd') { if (crossed > rn('dd')) { const had = rn('dd') >= DASH_LOOK; REC.dd = crossed; if (!had && crossed >= DASH_LOOK) { REC.sk = 'band'; newSk = 'Headband'; say('NEW LOOK: HEADBAND'); } } } else { REC.d = rn('d') + 1; if (rn('d') == DASH_NEED) say('SUNSET DASH OPEN', 'A race against the clock: find it on the start screen', 2.6); } if (mode == 'd') medCheck(m0, c0); denT[i] = .6; pop(DENX[i], 58, '+' + A.fmt(bonus), GOLD, 1.1, true); A.tone(520 + dens.filter(Boolean).length*70, .1, 'triangle', .05);
    if (!A.lowFx) for (let k = 0; k < 10; k++) { const a = k/10*TAU; sparks.push({x:DENX[i], y:24, vx:Math.cos(a)*70, vy:Math.sin(a)*50 + 20, t:.5, col:k % 2 ? GOLD : CREAM}); } };
  const onFly = () => { flies++; if (mode == 'c') REC.f = rn('f') + 1; };
  const onLevel = () => { const m0 = medNow(), c0 = crownHas(); if (mode == 'd') { dashT += DASH_SET; pop(w - 60, 11*T - 2, '+' + DASH_SET + ' SECONDS', GOLD, 1.5); } else if (mode == 'r') { REC.rv = rn('rv') + 1; if (rn('rv') == 1) { REC.sk = 'cap'; newSk = 'Conductor'; say('NEW LOOK: CONDUCTOR'); } } else { REC.lv = rn('lv') + 1; if (rn('lv') == 1) say('TRAIN TRACKS OPEN', 'A new map: find it on the start screen', 2.6); } track(); if (mode == 'r') medCheck(m0, c0); saveRec(); };
  const onPick = kind => { if (mode == 'c') REC.p = rn('p') + 1; pop(px, 6*T - 4, kind == 'shield' ? 'SHIELD' : 'SLOW', '#BFE3EE', 1); };
  const endRun = () => { if (mode == 'r') REC.rg = rn('rg') + 1; else if (mode == 'd') REC.dg = rn('dg') + 1; else REC.g = rn('g') + 1; track(); saveRec(); overT = .7; };

  const mkLanes = () => { const s = (1 + (level-1)*.14) * A.D(.8,1,1.2), L = [];
    const defs = [
      {r:1,dir:1,sp:45,kind:'log',len:3,gap:1.1}, {r:2,dir:-1,sp:58,kind:'turtle',len:3,gap:.9}, {r:3,dir:1,sp:76,kind:'log',len:2,gap:1.4},
      {r:4,dir:-1,sp:40,kind:level>=3?'gator':'log',len:4,gap:1.0}, {r:5,dir:1,sp:54,kind:'turtle',len:2,gap:1.2},
      ...(mode == 'r' ? [{r:7,dir:-1,sp:250,kind:'train',len:7,gap:4.6}, {r:8,dir:1,sp:215,kind:'train',len:6,gap:5.5}] : [{r:7,dir:-1,sp:70,kind:'truck',len:2,gap:2.6}, {r:8,dir:1,sp:95,kind:'car',len:1,gap:3.2}]), {r:9,dir:-1,sp:50,kind:'tractor',len:1.5,gap:2.4}, {r:10,dir:1,sp:135,kind:'racer',len:1,gap:5.5}];
    defs.forEach(d=>{ const lane = Object.assign({},d,{sp:d.sp*(d.kind == 'train' ? Math.min(s, 1.8) : s)*(.9+Math.random()*.2),objs:[]});   /* 41o: trains stop getting faster at 1.8x, so the lamp always leaves time */ const span = (d.len + d.len*d.gap)*T, n = Math.ceil((w + d.len*T)/span) + 1, off = Math.random()*span;
      for (let i=0;i<n;i++) lane.objs.push({x:i*span+off-span,len:d.len,ph:Math.random()*6.28,dive:i%2==0}); lane.wrap = n*span; L.push(lane); }); return L; };
  const reset = () => { level = 1; score = 0; lives = A.lives(A.D(5,4,3)+A.U('life')); dens = [0,0,0,0,0]; shieldN = A.U('shield'); slowT = 0; pickup = null; fly = null; resumed = false; lanes = mkLanes(); respawn(); sc(); newProb();
    paused = false; puffs.length = 0; warnT = {}; dashT = DASH_T; rip.length = 0; medUp = 0; newMd = ''; newMdN = 0; lampNew = false; gave = false; arm = 0; closeN = 0; closeT = 0; autNew = false;
    crossed = 0; flies = 0; lostN = 0; newSk = ''; newBest = false; best0 = rn(bk()); pops.length = 0; sparks.length = 0; banQ.length = 0; banner = null; shT = 0; dfx = null; deadT = 0; denT = [0,0,0,0,0]; };
  const respawn = () => { px = 240; pr = 11; furthest = 11; resp = true; face = 0; };
  const submerged = o => level>=2 && o.dive && Math.sin(time*1.1+o.ph) < -.55;
  const sinking = o => level>=2 && o.dive && Math.sin(time*1.1+o.ph) < -.2;
  const laneOf = r => lanes.find(l=>l.r==r);
  const die = m => { if (deadT>0 || st!='play') return;
    if (shieldN>0) { shieldN--; onShield(); say('SHIELD POPPED', 'Back to the start, no life lost'); A.sfx('blip'); respawn(); return; }
    if (!A.immortal && mode != 'd') lives--; deadT = .9; deadMsg = m; A.sfx('bad'); onLost(m);
    if (lives<=0) { st = 'dead'; A.sfx('over'); endRun(); if (mode == 'c') api.over(score); } };
  const hop0 = (dx,dy) => { if (st!='play' || deadT>0) return; pr = Math.max(0,Math.min(11,pr+dy)); px = Math.max(20,Math.min(w-20,px+dx*T)); hopA = 1; A.sfx('step');
    if (pr<furthest) { furthest = pr; score += 10; sc(); track(); }
    if (pr==0) { const i = DENX.findIndex(x=>Math.abs(px-x)<24);
      if (i<0 || dens[i]) return die(i<0 ? 'HEDGE' : 'DEN TAKEN');
      if (learn && denLab[i]!==prob.a) { try { api.edu && api.edu(false); } catch(e){} say('WRONG DEN', A.solved(prob), 2.4); return die('WRONG'); }
      if (learn) { try { api.edu && api.edu(true); } catch(e){} }
      dens[i] = 1; let bonus = 100*level; if (fly && fly.i==i) { bonus += 200; fly = null; onFly(); say('FIREFLY BONUS +200'); }
      score += bonus; sc(); A.sfx('point'); onDen(i, bonus);
      if (dens.every(Boolean)) { score += 500*level; level++; lives = A.addLife(lives, mode == 'c' ? api : null); dens = [0,0,0,0,0]; lanes = mkLanes(); A.sfx('win');
        say('LEVEL '+level+'  ·  +'+A.fmt(500*(level-1)), (level==2?'Some turtles dive now':level==3?'Gators! Ride the back, not the jaws':'Everything is faster')+(mode == 'd' ? '  ·  +'+DASH_SET+' seconds' : '  ·  +1 life'), 2);
        sc(); if (mode == 'c') stat(api,'crossLevel',level); onLevel(); }
      track(); saveRec(); newProb(); respawn(); } };
  // 39f: the hop itself is the old rule (hop0). This only adds which way the critter looks and a short slide from where it was.
  const hop = (dx,dy) => { if (st!='play' || deadT>0 || helpOpen) return; const x0 = px, r0 = pr, cc = closeAt(); resp = false; hop0(dx,dy);
    if (cc && !resp && deadT <= 0 && st == 'play' && pr != r0 && closeT <= 0) { closeN++; closeT = 1.5; pop(x0, r0*T + 8, 'CLOSE CALL', GOLD, 1); A.tone(988, .06, 'triangle', .04); }   /* 49s: hopped out from under something */
    if (!resp && deadT<=0 && st=='play') { face = dx>0 ? Math.PI/2 : dx<0 ? -Math.PI/2 : dy>0 ? Math.PI : 0; hox = x0 - px; hoy = (r0 - pr)*T;
      if (!A.lowFx && pr >= 1 && pr <= 5) { const l = laneOf(pr); if (l && l.objs.some(o => px > o.x + 4 && px < o.x + o.len*T - 4 && !(l.kind == 'turtle' && submerged(o)))) { rip.push({x:px, r:pr, t:.45}); if (rip.length > 4) rip.shift(); } }
      if (!A.lowFx && r0 >= 6) { for (const sd of [-1, 1]) puffs.push({x:x0 + sd*7, y:r0*T + T/2 + 11, vx:sd*30, t:.35}); if (puffs.length > 12) puffs.splice(0, puffs.length - 12); } } else { hox = hoy = 0; } };
  const tick = dt => { time += dt;
    if (mode == 'd') { const b4 = dashT; dashT -= dt; if (dashT > 0 && dashT <= 5 && Math.ceil(dashT) != Math.ceil(b4)) A.tone(660, .05, 'square', .03); if (dashT <= 0) { dashT = 0; st = 'dead'; A.sfx('over'); endRun(); return; } }
    if (slowT>0) slowT -= dt; const m = (slowT>0 ? .5 : 1) * (1 - .1*A.U('slow')); hopA = Math.max(0,hopA-dt*8);
    lanes.forEach(l=>l.objs.forEach(o=>{ o.x += l.dir*l.sp*m*dt; if (l.dir>0 && o.x>w) o.x -= l.wrap; if (l.dir<0 && o.x+o.len*T<0) o.x += l.wrap; }));
    // 41o: a lamp and a bell 1.4 s before a train comes onto the board
    if (mode == 'r') lanes.forEach(l => { if (l.kind != 'train') return; const v = l.sp*m; let due = false; l.objs.forEach(o => { const d = l.dir > 0 ? -(o.x + o.len*T) : o.x - w; if (d > 0 && d < v*1.4) due = true; }); if (due && !warnT[l.r]) A.tone(l.r == 7 ? 880 : 740, .09, 'square', .03); warnT[l.r] = due; });
    flyT -= dt; if (flyT<=0) { flyT = 6+Math.random()*4; const free = [0,1,2,3,4].filter(i=>!dens[i]); fly = free.length && Math.random()<.75 ? {i:free[Math.random()*free.length|0],t:5} : null; }
    if (fly) { fly.t -= dt; if (fly.t<=0) fly = null; }
    if (!pickup && Math.random()<dt*.07) pickup = {x:40+40*(Math.random()*11|0),kind:Math.random()<.5?'shield':'slow',t:9};
    if (pickup) { pickup.t -= dt; if (pickup.t<=0) pickup = null; }
    if (deadT>0) { deadT -= dt; if (deadT<=0) respawn(); return; }
    if (pr>=1 && pr<=5) { const l = laneOf(pr), o = l.objs.find(o=>px>o.x+4 && px<o.x+o.len*T-4 && !(l.kind=='turtle' && submerged(o)));
      if (!o) return die('SPLASH'); px += l.dir*l.sp*m*dt; if (px<6 || px>w-6) return die('SWEPT AWAY');
      if (l.kind=='gator' && (l.dir>0 ? px>o.x+(o.len-1)*T : px<o.x+T)) return die('CHOMP'); }
    if (pr>=7 && pr<=10) { const l = laneOf(pr); if (l.objs.some(o=>px+12>o.x+3 && px-12<o.x+o.len*T-3)) return die(l.kind == 'train' ? 'TOOT TOOT' : 'SPLAT'); }
    if (pickup && pr==6 && Math.abs(px-pickup.x)<24) { if (pickup.kind=='shield') { shieldN++; say('SHIELD', 'Survives one hit', 1.2); } else { slowT = 6; say('SLOW', 'Traffic and river at half speed', 1.2); } onPick(pickup.kind); pickup = null; A.sfx('coin'); } };
  const fxStep = dt => { if (arm > 0) arm -= dt; if (closeT > 0) closeT -= dt; if (shT > 0) shT -= dt; if (overT > 0) overT -= dt; if (dfx) { dfx.t += dt; if (dfx.t > .9 && st != 'dead') dfx = null; }
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = banQ.length ? banQ.shift() : null; }
    for (let i = 0; i < 5; i++) if (denT[i] > 0) denT[i] -= dt;
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 18*dt; if (pops[i].life <= 0) pops.splice(i, 1); }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t -= dt; if (s.g) s.vy += s.g*dt; s.x += s.vx*dt; s.y += s.vy*dt; if (s.t <= 0) sparks.splice(i, 1); }
    for (let i = puffs.length - 1; i >= 0; i--) { puffs[i].t -= dt; if (puffs[i].t <= 0) puffs.splice(i, 1); }
    for (let i = rip.length - 1; i >= 0; i--) { rip[i].t -= dt; if (rip[i].t <= 0) rip.splice(i, 1); } };

  // ---------- 39f: drawn art, house style (ink outlines, flat muted colours) ----------
  const rr = (q, x, y, bw, bh, r) => { q.beginPath(); if (q.roundRect) q.roundRect(x, y, bw, bh, r); else q.rect(x, y, bw, bh); };
  const heartPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x, y + s*.95); q.bezierCurveTo(x - s*1.7, y - s*.1, x - s*.75, y - s*1.25, x, y - s*.35); q.bezierCurveTo(x + s*.75, y - s*1.25, x + s*1.7, y - s*.1, x, y + s*.95); q.closePath(); };
  const shieldPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x - s, y - s*.9); q.lineTo(x + s, y - s*.9); q.lineTo(x + s, y); q.quadraticCurveTo(x + s, y + s*.85, x, y + s*1.15); q.quadraticCurveTo(x - s, y + s*.85, x - s, y); q.closePath(); };
  const glassPath = (q, x, y, s) => { q.beginPath(); q.moveTo(x - s*.8, y - s); q.lineTo(x + s*.8, y - s); q.lineTo(x - s*.8, y + s); q.lineTo(x + s*.8, y + s); q.closePath(); };
  const starPath = (q, x, y, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r2 = i % 2 ? s*.45 : s; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r2, y + Math.sin(a)*r2); } q.closePath(); };
  // small signs on any canvas: 0 heart, 1 shield, 2 hourglass
  const watchTo = (q, x, y, s) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, s*.26); q.fillStyle = INK; q.fillRect(x - s*.28, y - s*1.45, s*.56, s*.5); q.fillRect(x - s*.55, y - s*1.62, s*1.1, s*.3);
    q.save(); q.translate(x + s*.86, y - s*.86); q.rotate(Math.PI/4); q.fillRect(-s*.2, -s*.3, s*.4, s*.4); q.restore();
    q.fillStyle = CREAM; q.beginPath(); q.arc(x, y + s*.1, s, 0, TAU); q.fill(); q.stroke(); q.fillStyle = '#E08A4A'; q.beginPath(); q.moveTo(x, y + s*.1); q.arc(x, y + s*.1, s*.68, -Math.PI/2, Math.PI*.15); q.closePath(); q.fill();
    q.lineWidth = Math.max(1.2, s*.2); q.beginPath(); q.moveTo(x, y + s*.1); q.lineTo(x, y - s*.5); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x, y + s*.1, s*.16, 0, TAU); q.fill(); };
  const sign = (q, i, x, y, s) => { if (i == 3) return watchTo(q, x, y, s); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, s*.28); if (i == 0) { heartPath(q, x, y, s); q.fillStyle = '#D9705F'; } else if (i == 1) { shieldPath(q, x, y, s); q.fillStyle = '#6FB6D9'; } else { glassPath(q, x, y, s); q.fillStyle = '#E08A4A'; } q.fill(); q.stroke(); };
  const token = (q, kind, x, y, r) => { q.fillStyle = CREAM; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.stroke(); sign(q, kind == 'shield' ? 1 : 2, x, y, r*.52); };
  const fireflyTo = (q, x, y, s, glow) => { if (glow) { q.fillStyle = 'rgba(246,227,161,.4)'; q.beginPath(); q.arc(x, y, s*2.5, 0, TAU); q.fill(); }
    q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 1.5; q.fillStyle = 'rgba(251,247,238,.9)'; q.beginPath(); q.ellipse(x - s*.8, y - s*.7, s*.85, s*.45, -.5, 0, TAU); q.fill(); q.stroke(); q.beginPath(); q.ellipse(x + s*.8, y - s*.7, s*.85, s*.45, .5, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = GOLD; q.beginPath(); q.ellipse(x, y + s*.15, s*.62, s, 0, 0, TAU); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x, y - s*.75, s*.42, 0, TAU); q.fill(); };
  // the critter on any canvas, drawn around (0, 0), looking up. sq = hop stretch 0..1, mood: 0 normal, 1 blink, 2 dazed
  const frogTo = (q, look, sq, mood) => { q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = 2.2;
    const body = look == 'star' ? GOLD : '#8DBF5A', dark = look == 'star' ? '#B98C2E' : '#5E9447';
    q.fillStyle = dark; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s*10.5, 8 + sq*5, 5.5, 4 + sq*3, s*.5, 0, TAU); q.fill(); q.stroke(); }
    for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s*10.5, -4 - sq*4, 3.6, 3, 0, 0, TAU); q.fill(); q.stroke(); }
    q.fillStyle = body; q.beginPath(); q.ellipse(0, 1, 11.5, 11 + sq*2, 0, 0, TAU); q.fill(); q.stroke();
    if (look == 'spots') { q.fillStyle = dark; [[-4.5, 3, 2.3], [4, 6, 2], [2.5, -.5, 1.6], [-2, 8, 1.4]].forEach(d => { q.beginPath(); q.arc(d[0], d[1], d[2], 0, TAU); q.fill(); }); }
    if (look == 'lily') { q.lineWidth = 1.3; q.fillStyle = '#F3C2B8'; for (let k = 0; k < 5; k++) { const a = k/5*TAU - Math.PI/2; q.beginPath(); q.ellipse(Math.cos(a)*3.4, 4 + Math.sin(a)*3.4, 2.8, 1.9, a, 0, TAU); q.fill(); q.stroke(); } q.fillStyle = GOLD; q.beginPath(); q.arc(0, 4, 1.9, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (look == 'star') { q.lineWidth = 1.3; q.fillStyle = CREAM; starPath(q, 0, 4.5, 4.6); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (look == 'cap') { q.lineWidth = 1.4; q.fillStyle = '#5E8FB0'; rr(q, -6.5, -1, 13, 9.5, 3); q.fill(); q.stroke(); q.fillStyle = INK; q.fillRect(-7.5, -2.6, 15, 2.8); q.fillStyle = GOLD; q.beginPath(); q.arc(0, 4, 1.8, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (look == 'band') { q.lineWidth = 1.4; q.fillStyle = '#D9705F'; q.beginPath(); q.moveTo(10, -3); q.lineTo(17, -6.5); q.lineTo(15.5, -1.5); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(10, -2); q.lineTo(16.5, 2.5); q.lineTo(12, 3); q.closePath(); q.fill(); q.stroke();
      q.beginPath(); q.moveTo(-10.6, -5); q.quadraticCurveTo(0, -8.5, 10.6, -5); q.lineTo(11.3, -1.2); q.quadraticCurveTo(0, -4.6, -11.3, -1.2); q.closePath(); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    if (look == 'crown') { q.lineWidth = 1.3; q.fillStyle = GOLD; q.beginPath(); q.moveTo(-6.2, 9); q.lineTo(-7.2, .5); q.lineTo(-3.3, 4); q.lineTo(0, -1.2); q.lineTo(3.3, 4); q.lineTo(7.2, .5); q.lineTo(6.2, 9); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#D9705F'; q.beginPath(); q.arc(0, 6, 1.4, 0, TAU); q.fill(); q.stroke(); q.lineWidth = 2.2; }
    q.fillStyle = CREAM; q.lineWidth = 1.8; for (const s of [-1, 1]) { q.beginPath(); q.arc(s*6.2, -8, 4.5, 0, TAU); q.fill(); q.stroke(); }
    if (mood == 2) { q.lineWidth = 1.6; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*6.2 - 2, -10); q.lineTo(s*6.2 + 2, -6); q.moveTo(s*6.2 + 2, -10); q.lineTo(s*6.2 - 2, -6); q.stroke(); } }
    else if (mood == 1) { q.lineWidth = 1.6; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s*6.2 - 2.6, -8); q.lineTo(s*6.2 + 2.6, -8); q.stroke(); } }
    else { q.fillStyle = INK; for (const s of [-1, 1]) { q.beginPath(); q.arc(s*6.2, -8.8, 2, 0, TAU); q.fill(); } } };
  // 45h: a medal on any canvas (tier 1 bronze, 2 silver, 3 gold; 0 = the dashed empty place)
  const medalTo = (q, x, y, r, tier) => { q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, r*.16);
    if (!tier) { q.setLineDash([r*.4, r*.35]); q.strokeStyle = 'rgba(43,42,38,.45)'; q.beginPath(); q.arc(x, y + r*.15, r*.8, 0, TAU); q.stroke(); q.restore(); return; }
    for (const s of [-1, 1]) { q.fillStyle = s < 0 ? '#D9705F' : '#5E8FB0'; q.beginPath(); q.moveTo(x + s*r*.15, y - r*.3); q.lineTo(x + s*r*.85, y - r*1.5); q.lineTo(x + s*r*.3, y - r*1.5); q.lineTo(x - s*r*.3, y - r*.55); q.closePath(); q.fill(); q.stroke(); }
    q.fillStyle = MEDC[tier]; q.beginPath(); q.arc(x, y + r*.15, r*.85, 0, TAU); q.fill(); q.stroke();
    q.lineWidth = Math.max(1, r*.09); q.strokeStyle = 'rgba(43,42,38,.45)'; q.beginPath(); q.arc(x, y + r*.15, r*.6, 0, TAU); q.stroke();
    q.strokeStyle = INK; q.fillStyle = CREAM; starPath(q, x, y + r*.17, r*.4); q.fill(); q.stroke(); q.restore(); };
  // 47d: a paper lantern on any canvas, hanging from (x, y - 1.9 s); rot swings it, glow 0..1
  const lanternTo = (q, x, y, s, rot, col, glow) => { q.save(); q.translate(x, y - s*1.9); q.rotate(rot || 0); q.translate(0, s*1.9); q.lineJoin = 'round'; q.lineCap = 'round';
    if (glow > 0) { q.fillStyle = 'rgba(246,227,161,'+Math.min(.6, .16 + .34*glow).toFixed(2)+')'; q.beginPath(); q.arc(0, 0, s*2.1, 0, TAU); q.fill(); }
    q.strokeStyle = INK; q.lineWidth = Math.max(1.2, s*.18); q.beginPath(); q.moveTo(0, -s*1.9); q.lineTo(0, -s*1.1); q.moveTo(0, s*1.1); q.lineTo(0, s*1.6); q.stroke();
    q.lineWidth = Math.max(1.5, s*.26); q.fillStyle = col; q.beginPath(); q.ellipse(0, 0, s*.88, s, 0, 0, TAU); q.fill(); q.stroke();
    q.strokeStyle = 'rgba(43,42,38,.4)'; q.lineWidth = Math.max(1, s*.13); q.beginPath(); q.ellipse(0, 0, s*.42, s, 0, 0, TAU); q.stroke();
    q.fillStyle = '#F6E3A1'; q.beginPath(); q.ellipse(0, s*.08, s*.26, s*.44, 0, 0, TAU); q.fill();
    q.fillStyle = INK; q.fillRect(-s*.48, -s*1.22, s*.96, s*.34); q.fillRect(-s*.38, s*.9, s*.76, s*.3); q.restore(); };
  // 49s: a fallen leaf and a pumpkin on any canvas
  const LEAFC = ['#E08A4A', '#D9705F', '#E2B84A', '#B5703C'];
  const leafTo = (q, x, y, s, rot, col) => { q.save(); q.translate(x, y); q.rotate(rot || 0); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.1, s*.22); q.fillStyle = col;
    q.beginPath(); q.moveTo(0, -s); q.quadraticCurveTo(s*.95, -s*.35, 0, s); q.quadraticCurveTo(-s*.95, -s*.35, 0, -s); q.closePath(); q.fill(); q.stroke();
    q.lineWidth = Math.max(.9, s*.15); q.beginPath(); q.moveTo(0, -s*.55); q.lineTo(0, s*1.45); q.stroke(); q.restore(); };
  const pumpkinTo = (q, x, y, s) => { q.save(); q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, s*.2);
    q.fillStyle = '#7FA66B'; q.beginPath(); q.moveTo(x - s*.12, y - s*.75); q.lineTo(x + s*.1, y - s*1.35); q.lineTo(x + s*.4, y - s*1.25); q.lineTo(x + s*.22, y - s*.7); q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#E08A4A'; q.beginPath(); q.ellipse(x, y, s, s*.8, 0, 0, TAU); q.fill(); q.stroke();
    q.strokeStyle = 'rgba(43,42,38,.45)'; q.lineWidth = Math.max(1, s*.13); q.beginPath(); q.ellipse(x, y, s*.42, s*.78, 0, 0, TAU); q.stroke(); q.restore(); };
  const LAMPX = [96, 192, 288, 384], LAMPC = ['#E08A4A', '#D9705F', '#E2B84A', '#E08A4A'];
  const wheel = (x, y, r) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#B8B2A2'; g.beginPath(); g.arc(x, y, r*.42, 0, TAU); g.fill(); };
  const VCOL = ['#6FB6D9', '#D9705F', '#E2B84A', '#B58BB0'];
  const vehicle = (kind, x, y, L, dir, idx) => { const f = dir > 0 ? 1 : -1, front = dir > 0 ? x + L - 2 : x + 2; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5;
    g.fillStyle = 'rgba(43,42,38,.25)'; rr(g, x + 4, y + 31, L - 8, 5, 3); g.fill();
    const bus = kind == 'truck' && idx % 2 == 1, win = '#CFE6EE';
    if (kind == 'truck' && !bus) { const cabW = 26, cabX = dir > 0 ? x + L - cabW - 2 : x + 2, boxX = dir > 0 ? x + 2 : x + cabW + 4, bw = L - cabW - 6;
      g.fillStyle = '#EDE6D2'; rr(g, boxX, y + 6, bw, 26, 4); g.fill(); g.stroke(); g.fillStyle = '#7FA66B'; g.fillRect(boxX + 5, y + 15, bw - 10, 7); g.lineWidth = 1.5; g.strokeRect(boxX + 5, y + 15, bw - 10, 7); g.lineWidth = 2.5;
      g.fillStyle = '#5E8FB0'; rr(g, cabX, y + 10, cabW, 22, 5); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; rr(g, dir > 0 ? cabX + cabW - 12 : cabX + 4, y + 13, 8, 9, 2); g.fill(); g.stroke();
      wheel(boxX + 11, y + 33, 5); wheel(boxX + bw - 11, y + 33, 5); wheel(cabX + cabW/2, y + 33, 5); }
    else if (bus) { g.fillStyle = GOLD; rr(g, x + 2, y + 7, L - 4, 25, 6); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; for (let k = 0; k < Math.floor((L - 14)/14); k++) { rr(g, x + 8 + k*14, y + 11, 10, 9, 2); g.fill(); g.stroke(); } g.fillStyle = INK; g.fillRect(x + 4, y + 24, L - 8, 2); wheel(x + 14, y + 33, 5); wheel(x + L - 14, y + 33, 5); }
    else if (kind == 'tractor') { const cab = dir > 0 ? x + 6 : x + L - 30; g.fillStyle = '#8A6A4A'; rr(g, cab, y + 3, 24, 18, 3); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; rr(g, cab + 4, y + 6, 16, 8, 2); g.fill(); g.stroke(); g.lineWidth = 2.5;
      g.fillStyle = '#E08A4A'; rr(g, x + 3, y + 15, L - 6, 15, 5); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(dir > 0 ? x + L - 13 : x + 9, y + 6, 4, 10);
      if (!A.lowFx) { g.fillStyle = 'rgba(251,247,238,'+(.35 + .2*Math.sin(time*8 + idx)).toFixed(2)+')'; g.beginPath(); g.arc(dir > 0 ? x + L - 11 : x + 11, y + 1 - Math.sin(time*5 + idx)*2, 4, 0, TAU); g.fill(); }
      wheel(dir > 0 ? x + 16 : x + L - 16, y + 29, 9); wheel(dir > 0 ? x + L - 11 : x + 11, y + 32, 5.5); }
    else { const racer = kind == 'racer', top = racer ? y + 14 : y + 9, hgt = racer ? 17 : 22, col = racer ? '#B58BB0' : VCOL[idx % 4];
      if (!racer) { g.fillStyle = col; rr(g, x + 9, top - 5, L - 18, 12, 5); g.fill(); g.stroke(); g.fillStyle = win; g.lineWidth = 1.5; rr(g, x + 12, top - 2, L - 24, 6, 2); g.fill(); g.stroke(); g.lineWidth = 2.5; }
      g.fillStyle = col; rr(g, x + 2, top, L - 4, hgt, racer ? 8 : 6); g.fill(); g.stroke();
      if (racer) { g.fillStyle = CREAM; g.fillRect(x + 6, top + hgt/2 - 2, L - 12, 4); g.fillStyle = win; g.lineWidth = 1.5; rr(g, dir > 0 ? x + L - 19 : x + 9, top - 3, 10, 7, 3); g.fill(); g.stroke(); g.lineWidth = 2.5; g.fillStyle = INK; g.fillRect(dir > 0 ? x + 1 : x + L - 5, top - 4, 4, 8); }
      wheel(x + 10, y + 33, 5); wheel(x + L - 10, y + 33, 5); }
    g.fillStyle = '#F6E3A1'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.arc(front, y + 24, 2.6, 0, TAU); g.fill(); g.stroke();
    if (!A.lowFx) { g.fillStyle = 'rgba(246,227,161,'+(.12 + .22*duskK()).toFixed(2)+')'; g.beginPath(); g.moveTo(front, y + 22); g.lineTo(front + f*30, y + 12); g.lineTo(front + f*30, y + 36); g.lineTo(front, y + 26); g.fill(); } };
  const log = (x, y, L) => { g.lineJoin = 'round'; g.fillStyle = '#A9825C'; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y + 7, L, 26, 12); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,42,38,.4)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let k = 0; k < Math.floor((L - 24)/20); k++) { g.beginPath(); g.moveTo(x + 14 + k*20, y + 14 + (k % 2)*8); g.lineTo(x + 24 + k*20, y + 14 + (k % 2)*8); g.stroke(); }
    g.fillStyle = '#DDBE8C'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(x + L - 8, y + 20, 5, 10.5, 0, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + L - 8, y + 20, 2, 5, 0, 0, TAU); g.stroke();
    g.fillStyle = '#7FA66B'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + L*.32, y + 9, 6, 3.2, -.3, 0, TAU); g.fill(); g.stroke(); };
  const turtle = (cx, cy, k, ph, dir) => { const pad = A.lowFx ? 0 : Math.sin(time*6 + ph + k)*2.2, f = dir > 0 ? 1 : -1; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2; g.fillStyle = '#B5C98A';
    [[-10, -11 + pad], [10, -11 - pad], [-10, 11 - pad], [10, 11 + pad]].forEach(d => { g.beginPath(); g.arc(cx + d[0], cy + d[1], 3.8, 0, TAU); g.fill(); g.stroke(); });
    g.beginPath(); g.arc(cx + f*16, cy, 5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx + f*18, cy - 2, 1.2, 0, TAU); g.fill();
    g.fillStyle = '#7FA66B'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(cx, cy, 14, 12.5, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,42,38,.45)'; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, 5.5, 0, TAU); g.stroke(); g.beginPath(); for (let a = 0; a < 6; a++) { const an = a*Math.PI/3; g.moveTo(cx + Math.cos(an)*5.5, cy + Math.sin(an)*5.5); g.lineTo(cx + Math.cos(an)*12, cy + Math.sin(an)*10.5); } g.stroke(); };
  const gator = (x, y, L, dir, ph) => { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.5; g.fillStyle = '#6E8F5E'; rr(g, x, y + 9, L, 22, 10); g.fill(); g.stroke();
    const bx = dir > 0 ? x : x + T, bl = L - T; g.fillStyle = '#4F6E4A'; g.lineWidth = 1.5; for (let k = 0; k < Math.floor((bl - 12)/14); k++) { g.beginPath(); g.moveTo(bx + 8 + k*14, y + 16); g.lineTo(bx + 13 + k*14, y + 10); g.lineTo(bx + 18 + k*14, y + 16); g.closePath(); g.fill(); g.stroke(); }
    const mx = dir > 0 ? x + L - T : x, open = A.lowFx ? 2 : 1 + Math.max(0, Math.sin(time*3 + ph))*5; g.lineWidth = 2.5;
    g.fillStyle = '#D9705F'; g.fillRect(mx + 3, y + 14, T - 6, 12);
    g.fillStyle = '#6E8F5E'; rr(g, mx, y + 6 - open, T, 12, 5); g.fill(); g.stroke(); rr(g, mx, y + 22 + open*.5, T, 11, 5); g.fill(); g.stroke();
    g.fillStyle = CREAM; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(mx + 5 + k*8, y + 18 - open); g.lineTo(mx + 11 + k*8, y + 18 - open); g.lineTo(mx + 8 + k*8, y + 23 - open); g.closePath(); g.fill(); g.stroke(); }
    const ex = dir > 0 ? mx + 7 : mx + T - 7; g.fillStyle = GOLD; g.lineWidth = 1.5; g.beginPath(); g.arc(ex, y + 9 - open, 3.6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(ex - 1, y + 7 - open, 2, 4.5); };
  // 41o: the train (engine at the front, cars behind) and the track lamp, on any canvas
  const wheelTo = (q, x, y, r) => { q.fillStyle = INK; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.fillStyle = '#B8B2A2'; q.beginPath(); q.arc(x, y, r*.42, 0, TAU); q.fill(); };
  const trainTo = (q, x, y, L, dir, idx, tm) => { const f = dir > 0 ? 1 : -1, LW = 62, n = Math.max(1, Math.round((L - LW)/54)), cw = (L - LW)/n, lx = dir > 0 ? x + L - LW : x, c0 = dir > 0 ? x : x + LW, win = '#CFE6EE'; q.lineJoin = 'round'; q.strokeStyle = INK;
    q.fillStyle = 'rgba(43,42,38,.25)'; rr(q, x + 4, y + 32, L - 8, 5, 3); q.fill();
    q.lineWidth = 4; q.beginPath(); q.moveTo(x + 10, y + 26); q.lineTo(x + L - 10, y + 26); q.stroke(); q.lineWidth = 2.5;
    for (let k = 0; k < n; k++) { const cx = c0 + k*cw; q.fillStyle = ['#D9705F', '#6FB6D9', '#E2B84A', '#7FA66B'][(k + idx) % 4]; rr(q, cx + 3, y + 7, cw - 6, 24, 5); q.fill(); q.stroke();
      q.fillStyle = win; q.lineWidth = 1.5; for (let j = 0; j < 3; j++) { rr(q, cx + 9 + j*(cw - 28)/2, y + 11, 10, 8, 2); q.fill(); q.stroke(); } q.lineWidth = 2.5; wheelTo(q, cx + 13, y + 33, 4.5); wheelTo(q, cx + cw - 13, y + 33, 4.5); }
    const cabX = dir > 0 ? lx + 3 : lx + LW - 25, stX = dir > 0 ? lx + LW - 24 : lx + 16, front = dir > 0 ? x + L - 2 : x + 2;
    q.fillStyle = '#5B6770'; rr(q, lx + 3, y + 12, LW - 6, 19, 7); q.fill(); q.stroke();
    q.fillStyle = INK; q.fillRect(stX, y + 3, 8, 10); q.fillRect(stX - 2, y + 2, 12, 3.5);
    q.fillStyle = '#D9705F'; rr(q, cabX, y + 3, 22, 28, 4); q.fill(); q.stroke(); q.fillStyle = win; q.lineWidth = 1.5; rr(q, cabX + 5, y + 7, 12, 9, 2); q.fill(); q.stroke(); q.lineWidth = 2.5;
    q.fillStyle = GOLD; q.beginPath(); q.moveTo(front, y + 32); q.lineTo(front - f*12, y + 32); q.lineTo(front - f*12, y + 21); q.closePath(); q.fill(); q.stroke();
    wheelTo(q, lx + 15, y + 32, 6); wheelTo(q, lx + LW/2, y + 32, 6); wheelTo(q, lx + LW - 15, y + 32, 6);
    q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 1.2; q.beginPath(); q.arc(front - f*4, y + 17, 3, 0, TAU); q.fill(); q.stroke();
    if (tm != null) for (let k = 0; k < 3; k++) { const a2 = (tm*1.6 + k/3) % 1; q.fillStyle = 'rgba(251,247,238,'+(.6*(1 - a2)).toFixed(2)+')'; q.beginPath(); q.arc(stX + 4 - f*a2*26, y - 1 - a2*8, 3 + a2*5, 0, TAU); q.fill(); } };
  const lampTo = (q, x, y, lit) => { q.lineJoin = 'round'; if (lit) { q.fillStyle = 'rgba(217,112,95,.32)'; q.beginPath(); q.arc(x, y - 5, 13, 0, TAU); q.fill(); }
    q.fillStyle = INK; q.fillRect(x - 2, y - 2, 4, 16); q.fillStyle = CREAM; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.arc(x, y - 5, 8, 0, TAU); q.fill(); q.stroke();
    q.fillStyle = lit ? '#D9705F' : '#6B6558'; q.lineWidth = 1.3; q.beginPath(); q.arc(x, y - 5, 4.6, 0, TAU); q.fill(); q.stroke(); };
  // the ground is drawn once: hedge with five den notches, river, grass strip, road, start lawn
  const mkBg = (md, au) => { const rl = md == 'r', HG = au ? '#A8643C' : '#3F6B4A', HL = au ? '#D29A58' : '#5E8A5A', GS = au ? '#CDB56C' : '#8DB56B', GB2 = au ? '#9A7B3E' : '#5E8A5A', LW = au ? '#C2A860' : '#7FA66B', RT = rl ? 9 : 7, b = document.createElement('canvas'); b.width = w*2; b.height = h*2; const q = b.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round';
    let sd = 2311; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
    q.fillStyle = '#6FA3B5'; q.fillRect(0, 0, w, 6*T); q.fillStyle = 'rgba(251,247,238,.08)'; for (let r = 1; r <= 5; r += 2) q.fillRect(0, r*T, w, T);
    q.strokeStyle = 'rgba(251,247,238,.3)'; q.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = rnd()*w, y = T + 8 + rnd()*(5*T - 16); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 6, y - 3, x + 12, y); q.stroke(); }
    // 43n: Sunset Dash has the low sun on the water (a path of gold glints that widens towards you)
    if (md == 'd') { q.fillStyle = 'rgba(224,138,74,.22)'; q.fillRect(0, 0, w, 6*T); for (let y = T + 7; y < 6*T - 4; y += 8) { const hw = 12 + (y - T)*.3, n = 2 + Math.floor(rnd()*2); for (let k = 0; k < n; k++) { const gw = 7 + rnd()*hw*.7, gx = w/2 + (rnd() - .5)*2*hw - gw/2; q.fillStyle = k % 2 ? 'rgba(246,227,161,.75)' : 'rgba(226,184,74,.7)'; rr(q, gx, y, gw, 3, 1.5); q.fill(); } } }
    // hedge: one shape with a notch for every den
    q.fillStyle = HG; q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.moveTo(-6, -6); q.lineTo(-6, T - 1);
    DENX.forEach(x => { q.lineTo(x - 23, T - 1); q.lineTo(x - 23, 14); q.quadraticCurveTo(x - 23, 5, x - 14, 5); q.lineTo(x + 14, 5); q.quadraticCurveTo(x + 23, 5, x + 23, 14); q.lineTo(x + 23, T - 1); });
    q.lineTo(w + 6, T - 1); q.lineTo(w + 6, -6); q.closePath(); q.fill(); q.stroke();
    q.strokeStyle = HL; q.lineWidth = 2; for (let i = 0; i < 46; i++) { const x = rnd()*w, y = 7 + rnd()*26; if (DENX.some(d => Math.abs(x - d) < 29)) continue; q.beginPath(); q.arc(x, y, 4, Math.PI*1.1, Math.PI*1.9); q.stroke(); }
    for (let x = 6; x < w; x += 11) { q.beginPath(); q.arc(x, 3, 4, Math.PI*.1, Math.PI*.9); q.stroke(); }
    // a lily pad in every den
    DENX.forEach(x => { q.fillStyle = '#7FA66B'; q.strokeStyle = INK; q.lineWidth = 2; q.beginPath(); q.ellipse(x, 28, 15, 7, 0, .35, TAU - .1); q.lineTo(x, 28); q.closePath(); q.fill(); q.stroke(); });
    // grass strip
    q.fillStyle = GS; q.fillRect(0, 6*T, w, T);
    q.strokeStyle = GB2; q.lineWidth = 1.8; for (let i = 0; i < 44; i++) { const x = rnd()*w, y = 6*T + 9 + rnd()*24; q.beginPath(); q.moveTo(x - 3, y - 4); q.lineTo(x, y + 2); q.lineTo(x + 3, y - 5); q.stroke(); }
    for (let i = 0; i < 9; i++) { const x = 14 + rnd()*(w - 28), y = 6*T + 9 + rnd()*22; q.fillStyle = [CREAM, GOLD, '#F3C2B8'][i % 3]; q.strokeStyle = INK; q.lineWidth = 1.2; q.beginPath(); q.arc(x, y, 3, 0, TAU); q.fill(); q.stroke(); }
    // road
    q.fillStyle = '#5F5E63'; q.fillRect(0, RT*T, w, (11 - RT)*T); for (let i = 0; i < 120; i++) { q.fillStyle = i % 2 ? 'rgba(251,247,238,.06)' : 'rgba(43,42,38,.14)'; q.fillRect(rnd()*w, RT*T + 5 + rnd()*((11 - RT)*T - 12), 2.5, 2.5); }
    q.fillStyle = 'rgba(251,247,238,.78)'; for (let r = RT + 1; r <= 10; r++) for (let x = 6; x < w; x += 40) { rr(q, x, r*T - 2, 22, 4, 2); q.fill(); }
    q.fillStyle = '#D8D2BF'; q.fillRect(0, RT*T, w, 4); q.fillRect(0, 11*T - 4, w, 4);
    // 41o: Train Tracks has a gravel bed with two tracks in rows 7 and 8
    if (rl) { q.fillStyle = '#B9AE94'; q.fillRect(0, 7*T, w, 2*T); for (let i = 0; i < 90; i++) { q.fillStyle = i % 2 ? 'rgba(251,247,238,.3)' : 'rgba(43,42,38,.18)'; q.fillRect(rnd()*w, 7*T + 3 + rnd()*(2*T - 8), 2.5, 2.5); }
      for (let r = 7; r <= 8; r++) { q.fillStyle = '#8A6A4A'; q.strokeStyle = INK; q.lineWidth = 1.5; for (let x = 4; x < w; x += 20) { rr(q, x, r*T + 5, 8, T - 10, 2); q.fill(); q.stroke(); }
        for (const yy of [r*T + 11, r*T + T - 11]) { q.strokeStyle = INK; q.lineWidth = 5; q.beginPath(); q.moveTo(-4, yy); q.lineTo(w + 4, yy); q.stroke(); q.strokeStyle = '#C9C4B6'; q.lineWidth = 2; q.beginPath(); q.moveTo(-4, yy); q.lineTo(w + 4, yy); q.stroke(); } } }
    // start lawn
    q.fillStyle = LW; q.fillRect(0, 11*T, w, T); q.strokeStyle = GB2; q.lineWidth = 1.8; for (let i = 0; i < 30; i++) { const x = rnd()*w, y = 11*T + 9 + rnd()*24; q.beginPath(); q.moveTo(x - 3, y - 4); q.lineTo(x, y + 2); q.lineTo(x + 3, y - 5); q.stroke(); }
    // 49s: Autumn Road has fallen leaves on the grass, the lawn and the road, a few in the hedge, and a pumpkin at each end of the grass strip
    if (au) { for (let i = 0; i < 34; i++) { const zone = i % 4, x = 8 + rnd()*(w - 16), y = zone == 0 ? 6*T + 8 + rnd()*24 : zone == 1 ? 11*T + 8 + rnd()*24 : zone == 2 ? RT*T + 8 + rnd()*((11 - RT)*T - 16) : 8 + rnd()*22; if (zone == 3 && DENX.some(d => Math.abs(x - d) < 30)) continue; leafTo(q, x, y, zone == 2 ? 3.6 : 4.4, rnd()*TAU, LEAFC[i % 4]); }
      pumpkinTo(q, 15, 6*T + 24, 8.5); pumpkinTo(q, w - 15, 6*T + 24, 7); }
    if (md == 'd') { q.fillStyle = 'rgba(224,138,74,.14)'; q.fillRect(0, 6*T, w, 6*T); q.fillStyle = 'rgba(43,42,38,.1)'; q.fillRect(0, 7*T, w, 4*T); }
    q.strokeStyle = INK; q.lineWidth = 3; (rl ? [6*T, 7*T, 9*T, 11*T] : [6*T, 7*T, 11*T]).forEach(y => { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); });
    return b; };
  const pill = (x, y, pw2, ph, fill) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x, y, pw2, ph, ph/2); g.fill(); g.stroke(); };
  const inkText = (s, x, y, col, mw) => { g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 4; g.strokeText(s, x, y, mw); g.fillStyle = col; A.FT(g, s, x, y, mw); };
  const overlay = (big, lines, tint) => { g.fillStyle = 'rgba(1,86,64,.84)'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = tint || '#D5F367'; g.font = '700 34px '+A.font; A.FT(g, big, w/2, h/2 - 84, w - 24);
    g.fillStyle = '#fff'; g.font = '500 15px '+A.font; lines.forEach((s2, i) => A.FT(g, s2, w/2, h/2 - 48 + i*23, w - 28));
    g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 3; rr(g, HB.x, HB.y, HB.w, HB.h, 20); g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; A.FT(g, 'How to play', w/2, HB.y + 25);
    if (showRB()) { const open = mode != 'c' || railOpen(); g.fillStyle = open ? '#F6E3A1' : '#D8D2BF'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, RB.x, RB.y, RB.w, RB.h, 20); g.fill(); g.stroke(); g.globalAlpha = open ? 1 : .6; g.fillStyle = '#015640'; g.font = '700 15px '+A.font; const mr = mode == 'c' ? medR() : 0; A.FT(g, mode != 'c' ? 'Back to the road' : 'Train Tracks', w/2 - (mr ? 8 : 0), RB.y + 25); g.globalAlpha = 1; if (mr) medalTo(g, RB.x + RB.w - 21, RB.y + 21, 9.5, mr); }
    if (showDB()) { const open = dashOpen(); g.fillStyle = open ? '#F3C9A0' : '#D8D2BF'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, DB.x, DB.y, DB.w, DB.h, 18); g.fill(); g.stroke(); g.globalAlpha = open ? 1 : .6; watchTo(g, DB.x + 24, DB.y + 19, 8); g.fillStyle = '#015640'; g.font = '700 15px '+A.font; const md2 = medD(); if (md2) g.font = '700 14px '+A.font; A.FT(g, 'Sunset Dash', w/2 + (md2 ? 1 : 12), DB.y + 23); g.globalAlpha = 1; if (md2) medalTo(g, DB.x + DB.w - 20, DB.y + 19, 9, md2); }
    if (gbShow()) { g.fillStyle = '#F3C2B8'; g.strokeStyle = INK; g.lineWidth = 3; rr(g, GB.x, GB.y, GB.w, GB.h, 20); if (arm > 0) g.fillStyle = '#E8907F'; g.fill(); g.stroke(); g.fillStyle = '#015640'; g.font = '700 '+(arm > 0 ? 13 : 15)+'px '+A.font; A.FT(g, arm > 0 ? (TOUCH ? 'Sure? Tap again' : 'Sure? Press G again') : TOUCH ? 'Give up' : 'Give up  (G)', w/2, GB.y + 25); }
    if (!TOUCH && st != 'play' && !(st == 'ready' && resumed)) { g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '600 11px '+A.font; A.FT(g, 'H opens How to play', w/2, HB.y - 7); } };
  const draw = () => { const lo = !!A.lowFx, look = skNow(); if (!bgC || bgKind != mode + (autOn ? 'a' : '')) { bgC = mkBg(mode, autOn); bgKind = mode + (autOn ? 'a' : ''); }
    g.save(); if (shT > 0 && !lo) g.translate((Math.random() - .5)*7*shT/.3, (Math.random() - .5)*7*shT/.3);
    g.drawImage(bgC, 0, 0, w, h);
    // moving ripples on the river
    if (!lo) { g.strokeStyle = 'rgba(251,247,238,.3)'; g.lineWidth = 2; g.lineCap = 'round'; for (let r = 1; r <= 5; r++) for (let k = 0; k < 4; k++) { const xx = ((k*131 + r*37 + time*(r % 2 ? 18 : -14)) % (w + 60) + w + 60) % (w + 60) - 30, yy = r*T + 12 + (k % 3)*9; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 8, yy - 3, xx + 16, yy); g.stroke(); } }
    { const dk = duskK(); if (dk > 0) { g.fillStyle = 'rgba(40,44,84,'+(.42*dk).toFixed(3)+')'; g.fillRect(0, 0, w, 11*T);
      if (dk > .4) for (let i = 0; i < 16; i++) { const sx = (i*97 + 31) % (w - 16) + 8, sy = T + 9 + (i*53) % (5*T - 18), al = (dk - .4)/.6*(lo ? .7 : .5 + .4*Math.sin(time*2.5 + i*1.7)); if (al <= 0) continue; g.fillStyle = 'rgba(251,247,238,'+al.toFixed(2)+')'; const r2 = 1.6 + (i % 3)*.7; g.beginPath(); g.moveTo(sx, sy - r2*1.8); g.lineTo(sx + r2*.5, sy - r2*.5); g.lineTo(sx + r2*1.8, sy); g.lineTo(sx + r2*.5, sy + r2*.5); g.lineTo(sx, sy + r2*1.8); g.lineTo(sx - r2*.5, sy + r2*.5); g.lineTo(sx - r2*1.8, sy); g.lineTo(sx - r2*.5, sy - r2*.5); g.closePath(); g.fill(); } } }
    if (autOn && !lo) for (let i = 0; i < 6; i++) { const lx = ((i*83 + time*(13 + i*3)) % (w + 40)) - 20, ly = ((i*67 + time*(20 + i*4)) % (11*T + 30)) - 15; g.globalAlpha = .85; leafTo(g, lx + Math.sin(time*1.3 + i)*8, ly, 4.2, time*1.1 + i*1.7, LEAFC[i % 4]); g.globalAlpha = 1; }   /* 49s: leaves drift over the ground, under the traffic */
    if (lampOn) LAMPX.forEach((x, i) => lanternTo(g, x, 22, 7, lo ? 0 : Math.sin(time*1.7 + i*1.9)*.14, LAMPC[i], lo ? .5 : .5 + .12*Math.sin(time*3 + i*2.3) + .5*duskK()));
    g.textAlign = 'center';
    DENX.forEach((x, i) => {
      if (dens[i]) { const k = denT[i] > 0 && !lo ? 1 + .25*Math.sin(denT[i]/.6*Math.PI) : 1; g.save(); g.translate(x, 22); g.scale(k*.82, k*.82); g.rotate(Math.PI); frogTo(g, look, 0, 1); g.restore(); }
      else if (learn && denLab[i] != null) { g.font = '700 '+(String(denLab[i]).length > 2 ? 13 : 17)+'px '+A.font; inkText(denLab[i], x, 23, CREAM, 40); }
      if (fly && fly.i == i) fireflyTo(g, x + (lo ? 0 : Math.sin(time*3)*4), 16 + (lo ? 0 : Math.sin(time*5)*2), 5, lo || Math.sin(time*9) > -.3); });
    if (mode == 'r') lanes.forEach(l => { if (l.kind != 'train') return; const y = l.r*T, on = !!warnT[l.r];
      if (on) { g.strokeStyle = 'rgba(226,184,74,.6)'; g.lineWidth = 3; g.setLineDash([10, 8]); g.lineDashOffset = lo ? 0 : -l.dir*time*60; g.beginPath(); g.moveTo(0, y + T/2); g.lineTo(w, y + T/2); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
      lampTo(g, l.dir > 0 ? 13 : w - 13, y + T/2, on && (lo || Math.sin(time*16) > -.2)); });
    lanes.forEach(l => { const y = l.r*T; l.objs.forEach((o, oi) => { const L = o.len*T; if (o.x > w + 40 || o.x + L < -40) return;
      if (l.kind == 'log') { if (!lo) { g.strokeStyle = 'rgba(251,247,238,.4)'; g.lineWidth = 2; g.beginPath(); const bx = l.dir > 0 ? o.x - 4 : o.x + L + 4; g.moveTo(bx, y + 12); g.lineTo(bx - l.dir*7, y + 12); g.moveTo(bx, y + 28); g.lineTo(bx - l.dir*9, y + 28); g.stroke(); } log(o.x, y, L); }
      else if (l.kind == 'turtle') { const sub = submerged(o), sk = sinking(o); g.globalAlpha = sub ? .2 : sk ? .55 : 1; for (let k = 0; k < o.len; k++) turtle(o.x + k*T + T/2, y + T/2, k, o.ph, l.dir); g.globalAlpha = 1;
        if (sk && !sub) { g.strokeStyle = 'rgba(251,247,238,.75)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.ellipse(o.x + L/2, y + T/2, L/2, 15, 0, 0, TAU); g.stroke(); g.setLineDash([]); } }
      else if (l.kind == 'gator') gator(o.x, y, L, l.dir, o.ph);
      else if (l.kind == 'train') trainTo(g, o.x, y, L, l.dir, oi, lo ? null : time + oi);
      else vehicle(l.kind, o.x, y, L, l.dir, oi); }); });
    if (pickup) { const bob = lo ? 0 : Math.sin(time*5)*2; if (pickup.t < 2 && Math.sin(time*18) > .2) g.globalAlpha = .45; token(g, pickup.kind, pickup.x, 6*T + 20 + bob, 12); g.globalAlpha = 1; }
    // banners sit on the grass strip, under the critter, so they never hide the road or the river
    if (banner && banner.t > 0 && st == 'play') { g.globalAlpha = Math.min(1, banner.t/.25); pill(w/2 - 168, 6*T + 3, 336, 34, GOLD); g.fillStyle = INK; g.textAlign = 'center';
      if (banner.sub) { g.font = '800 13px '+A.font; A.FT(g, banner.txt, w/2, 6*T + 17, 316); g.font = '600 11px '+A.font; A.FT(g, banner.sub, w/2, 6*T + 31, 316); } else { g.font = '800 15px '+A.font; A.FT(g, banner.txt, w/2, 6*T + 25, 316); } g.globalAlpha = 1; }
    // score and level on the left, lives (and shield, slow time) on the right
    g.textAlign = 'center'; g.font = '700 14px '+A.font; pill(6, 11*T + 7, 128, 26, CREAM); g.fillStyle = INK; A.FT(g, 'Lv '+level+'  ·  '+A.fmt(score), 70, 11*T + 25, 114);
    if (st == 'play') { g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(PB.x + 13, PB.y + 13, 13, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(PB.x + 7.5, PB.y + 7, 4, 12); g.fillRect(PB.x + 14.5, PB.y + 7, 4, 12); }
    if (mode == 'd') { const sec = Math.ceil(dashT), low = st == 'play' && dashT <= 10, tw = 72; pill(w - 6 - tw, 11*T + 7, tw, 26, low ? GOLD : CREAM); watchTo(g, w - 6 - tw + 17, 11*T + 20, 7); g.font = '700 14px '+A.font; g.textAlign = 'left'; g.fillStyle = INK; A.FT(g, Math.floor(sec/60)+':'+String(sec % 60).padStart(2, '0'), w - 6 - tw + 31, 11*T + 25);
      let x = w - 6 - tw - 4; if (shieldN > 0) { x -= 44; pill(x, 11*T + 7, 40, 26, CREAM); sign(g, 1, x + 13, 11*T + 20, 6); g.font = '700 13px '+A.font; g.fillStyle = INK; A.FT(g, ''+shieldN, x + 24, 11*T + 25); } if (slowT > 0) { x -= 44; pill(x, 11*T + 7, 40, 26, CREAM); sign(g, 2, x + 13, 11*T + 20, 6); g.font = '700 13px '+A.font; g.fillStyle = INK; A.FT(g, ''+Math.ceil(slowT), x + 24, 11*T + 25); } }
    else { const n = Math.max(0, lives), last = st == 'play' && n == 1, items = []; if (last) items.push(['t', 'LAST LIFE', 74]); else if (n <= 3) for (let i = 0; i < n; i++) items.push([0, '', 19]); else items.push([0, 'x '+n, 22 + String(n).length*9 + 14]);
      if (shieldN > 0) items.push([1, ''+shieldN, 34]); if (slowT > 0) items.push([2, ''+Math.ceil(slowT), 34]);
      const tw = items.reduce((a, it) => a + it[2], 0) + 16; let x = w - 6 - tw; pill(x, 11*T + 7, tw, 26, last ? GOLD : CREAM); x += 8; g.font = '700 13px '+A.font;
      items.forEach(it => { if (it[0] === 't') { g.textAlign = 'center'; g.fillStyle = INK; A.FT(g, it[1], x + it[2]/2, 11*T + 25); } else { sign(g, it[0], x + 9, 11*T + 20, it[0] == 0 ? 6.5 : 6); if (it[1]) { g.textAlign = 'left'; g.fillStyle = INK; A.FT(g, it[1], x + 20, 11*T + 25); } } x += it[2]; }); }
    for (const u of rip) { const k = 1 - u.t/.45, ux = pr == u.r && deadT <= 0 ? px : u.x; g.strokeStyle = 'rgba(251,247,238,'+(.8*(1 - k)).toFixed(2)+')'; g.lineWidth = 2; g.beginPath(); g.ellipse(ux, u.r*T + T/2 + 4, 14 + k*12, 7 + k*6, 0, 0, TAU); g.stroke(); }
    for (const u of puffs) { const k = 1 - u.t/.35; g.globalAlpha = .65*(1 - k); g.fillStyle = CREAM; g.beginPath(); g.arc(u.x + u.vx*k*.35, u.y - k*6, 3 + k*6, 0, TAU); g.fill(); } g.globalAlpha = 1;
    // the critter (or what happened to it)
    if (dfx && (deadT > 0 || st == 'dead')) { const y = dfx.r*T + T/2, wet = dfx.r >= 1 && dfx.r <= 5, k = Math.min(1, dfx.t/.6);
      if (wet) { g.strokeStyle = 'rgba(251,247,238,'+(1 - k).toFixed(2)+')'; g.lineWidth = 2.5; for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(dfx.x, y, 8 + k*22 - i*6, 4 + k*10 - i*3, 0, 0, TAU); g.stroke(); } }
      else { g.save(); g.translate(dfx.x, y); if (dfx.m == 'SPLAT') g.scale(1.25, .7); frogTo(g, look, 0, 2); g.restore(); }
      g.textAlign = 'center'; g.font = '800 15px '+A.font; inkText(dfx.m + '!', Math.max(56, Math.min(w - 56, dfx.x)), Math.max(18, y - 20 - k*6), '#F3C2B8'); }
    else if (st != 'dead') { const sl = lo ? 0 : hopA, fx2 = px + hox*sl, fy = pr*T + T/2 + hoy*sl - Math.sin(hopA*Math.PI)*(lo ? 0 : 5), blink = !lo && (time % 3.2) < .12;
      g.fillStyle = 'rgba(43,42,38,.25)'; g.beginPath(); g.ellipse(px + hox*sl, pr*T + T/2 + hoy*sl + 12, 12 - hopA*3, 4, 0, 0, TAU); g.fill();
      A.charAnim(g, fx2, fy, {seed:4, box:[-26, -24, 52, 46], feet:13}, time, q => { q.rotate(face); frogTo(q, look, hopA, blink ? 1 : 0); });
      if (shieldN > 0) { g.strokeStyle = '#6FB6D9'; g.lineWidth = 3; g.setLineDash([6, 5]); g.lineDashOffset = lo ? 0 : -time*14; g.beginPath(); g.arc(fx2, fy, 19, 0, TAU); g.stroke(); g.setLineDash([]); } }
    if (learn && prob) { g.textAlign = 'center'; g.font = '700 17px '+A.font; inkText(A.qText(prob), w/2 + 6, 11*T + 26, '#D5F367', 150);   /* 47d: clear of the pause button */ }
    for (const s of sparks) { g.globalAlpha = Math.min(1, s.t*3); g.fillStyle = s.col; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.arc(s.x, s.y, 2.6, 0, TAU); g.fill(); g.stroke(); } g.globalAlpha = 1;
    for (const q of pops) { g.globalAlpha = Math.min(1, q.life/.3); g.font = '800 '+(q.big ? 19 : 14)+'px '+A.font; g.textAlign = 'center'; inkText(q.txt, q.x, q.y, q.col); } g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke();
    const go = TOUCH ? 'Tap or press Space' : 'Click or press Space';
    if (st == 'ready') overlay(resumed ? 'PAUSED' : 'CRITTER CROSSING', resumed ? [MN()+'Level '+level+'  ·  '+A.fmt(score)+' points', go+' to keep crossing'] : ['Hop over the road and across the river', TOUCH ? 'Swipe to hop  ·  tap to hop forward' : 'Arrow keys or W A S D hop', 'Reach all 5 dens at the top', go+' to start']);
    if (st == 'dead') { const news = [mode == 'c' ? (newMdN == 1 ? 'New: '+newMd : newMdN > 1 ? newMdN+' new medals' : '') : medUp ? 'New medal: '+MEDN[medUp] : '', newSk ? 'New look: '+newSk : '', lampNew ? 'Hedge Lanterns lit' : '', autNew ? 'Autumn Road open' : ''].filter(Boolean);
      const ls = [MN()+A.fmt(score)+' points  \u00b7  level '+level, crossed+(crossed == 1 ? ' den' : ' dens')+' reached'+(flies ? '  \u00b7  '+flies+(flies == 1 ? ' firefly' : ' fireflies') : ''), 'Best score: '+A.fmt(rn(bk()))+(medNow() ? '  \u00b7  '+MEDN[medNow()]+' medal' : mode == 'd' ? '  \u00b7  Bronze medal at '+DMED[0]+' dens' : mode == 'r' ? '  \u00b7  Bronze medal at level '+RMED[0] : mPts() ? '  \u00b7  Medal points: '+mPts()+' of '+MDS.length*3 : ''),
        gave ? 'Stopped early: not counted as a finished game' : '', news.length ? news.join('  \u00b7  ')+'!' : '', go+' to try again'].filter(Boolean); if (ls.length > 5) ls.splice(1, 1);
      overlay(gave ? (mode == 'd' ? 'DASH STOPPED' : 'RUN STOPPED') : newBest && score > 0 ? 'NEW BEST!' : mode == 'd' ? 'TIME IS UP' : 'OUT OF LIVES', ls, newBest && score > 0 && !gave ? GOLD : null); }
    if (st == 'dead' && medNow()) medalTo(g, w/2, h/2 - 140, 17, medNow());
  };
  const closeHelp = () => { helpOpen = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  // 41o: the card has two pages (How to play, Train Tracks) and ignores presses for its first 0.35 s (the tap that opened it must not press what lands under the finger)
  const openHelp = (pg, t0, foc) => { if (helpOpen || st == 'play') return; helpOpen = true; helpPage = pg == 3 ? 3 : pg == 2 ? 2 : pg == 1 ? 1 : 0; const born = t0 || performance.now(), live = () => performance.now() - born > 350;
    const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,40,30,.55);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'cx-card';
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:8px 12px;width:462px;max-height:470px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => e.stopPropagation(); helpEl.onclick = () => { if (live()) closeHelp(); };
    const medRow = (list, have, lab, key) => { const r = mk('div', 'display:flex;justify-content:center;gap:12px;margin:3px 0 0'); r.dataset.gp = key; r.dataset.medal = ''+have; list.forEach((n, i) => { const got = have > i, d = mk('div', 'font-size:10.5px;font-weight:600;line-height:1.15;display:flex;align-items:center;gap:3px;opacity:'+(got ? 1 : .75)), cv = document.createElement('canvas'); cv.width = 52; cv.height = 56; cv.style.cssText = 'width:26px;height:28px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, 13, 15, 10, got ? i + 1 : 0); d.dataset.tier = ''+(i + 1); d.dataset.got = got ? '1' : '0'; d.append(cv, document.createTextNode(MEDN[i + 1]+': '+lab(n))); r.appendChild(d); }); card.appendChild(r); };
    const line = (hd, tx) => { const d = mk('div', 'font-size:11.5px;line-height:1.24;margin:0 0 3px'); d.append(mk('b', '', hd+' '), document.createTextNode(tx)); card.appendChild(d); };
    const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 3px'); ['How to play', 'Train Tracks', 'Sunset Dash', 'Medals'].forEach((n, i) => { const bt = mk('button', 'flex:1;border:'+(i == helpPage ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(i == helpPage ? '#F6E3A1' : '#EDE9D8')+';padding:0 4px;height:21px;line-height:1;box-sizing:border-box;font-family:'+A.font+';font-weight:700;font-size:12.5px;color:#015640;cursor:pointer', n); bt.dataset.gp = 'cx-tab'+i; bt.dataset.live = '1'; bt.onclick = ev => { if (i == helpPage || !live()) return; closeHelp(); openHelp(i, born, ev && ev.detail === 0 ? i : undefined); }; tabs.appendChild(bt); }); card.appendChild(tabs);
    if (helpPage == 3) {
      card.appendChild(mk('div', 'font-size:11.5px;line-height:1.24;margin:2px 0 4px', 'Medals come from the records you already have on this device. A better record earns a better medal, and a medal is never taken away.'));
      if (recBad) { const bd = mk('div', 'font-size:11.5px;font-weight:700;margin:0 0 4px', 'Your records could not be read on this device, so no medals are shown.'); bd.dataset.gp = 'cx-mbad'; card.appendChild(bd); }
      const box = mk('div', 'display:flex;flex-direction:column;gap:3px'); box.dataset.gp = 'cx-meds';
      MDS.forEach(e => { const m = mdOf(e), on = mdOn(e), row = mk('div', 'display:flex;align-items:center;gap:4px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:9px;padding:1px 6px;opacity:'+(on ? 1 : .6)); row.dataset.md = e.k; row.dataset.m = ''+m; row.dataset.v = ''+rn(e.k); row.dataset.on = on ? '1' : '0';
        const left = mk('div', 'flex:1;min-width:0'); left.append(mk('div', 'font-size:12px;font-weight:700;line-height:1.15', e.n), mk('div', 'font-size:10px;font-weight:600;line-height:1.15', on ? e.lab+': '+A.fmt(rn(e.k)) : e.side == 'd' ? 'Opens with Sunset Dash' : 'Opens with Train Tracks')); row.appendChild(left);
        e.lim.forEach((n, i) => { const got = m > i, d = mk('div', 'display:flex;align-items:center;gap:2px;font-size:10.5px;font-weight:700;width:66px;flex:none;opacity:'+(got ? 1 : .7)), cv = document.createElement('canvas'); cv.width = 52; cv.height = 56; cv.style.cssText = 'width:26px;height:28px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); medalTo(q, 13, 15, 10, got ? i + 1 : 0); d.dataset.tier = ''+(i + 1); d.dataset.got = got ? '1' : '0'; d.append(cv, document.createTextNode(A.fmt(n))); row.appendChild(d); });
        box.appendChild(row); });
      card.appendChild(box);
      const pl = mk('div', 'font-size:12px;font-weight:700;text-align:center;margin:5px 0 0', 'Medal points: '+mPts()+' of '+MDS.length*3+'  (bronze 1, silver 2, gold 3)'); pl.dataset.gp = 'cx-mpts'; pl.dataset.pts = ''+mPts(); card.appendChild(pl);
      const lo2 = lampOpen(), ln = lampNow(), lb = mk('button', 'display:flex;align-items:center;justify-content:center;gap:6px;margin:4px auto 0;border:'+(ln ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;padding:1px 16px 1px 10px;font-family:'+A.font+';font-weight:700;font-size:12.5px;background:'+(ln ? '#F6E3A1' : '#EDE9D8')+';color:#015640;cursor:'+(lo2 ? 'pointer' : 'default')+';opacity:'+(lo2 ? 1 : .6)); lb.dataset.gp = 'cx-lamp'; lb.dataset.open = lo2 ? '1' : '0'; lb.dataset.on = ln ? '1' : '0'; if (lo2) lb.dataset.live = '1';
      { const cv = document.createElement('canvas'); cv.width = 52; cv.height = 68; cv.style.cssText = 'width:26px;height:34px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); lanternTo(q, 13, 19, 8, 0, '#E08A4A', ln ? .7 : 0); lb.append(cv, document.createTextNode(lo2 ? 'Hedge Lanterns: '+(ln ? 'on' : 'off') : 'Hedge Lanterns: '+LAMP_NEED+' medal points')); }
      lb.onclick = ev => { if (!lo2 || !live()) return; REC.hl = ln ? 0 : 1; saveRec(); lampOn = lampNow(); closeHelp(); openHelp(3, born, ev && ev.detail === 0 ? 'lamp' : undefined); }; card.appendChild(lb);
      { const ao = autOpen(), an = autNow(), ab = mk('button', 'display:flex;align-items:center;justify-content:center;gap:6px;margin:3px auto 0;border:'+(an ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;padding:1px 16px 1px 10px;font-family:'+A.font+';font-weight:700;font-size:12.5px;background:'+(an ? '#F6E3A1' : '#EDE9D8')+';color:#015640;cursor:'+(ao ? 'pointer' : 'default')+';opacity:'+(ao ? 1 : .6)); ab.dataset.gp = 'cx-aut'; ab.dataset.open = ao ? '1' : '0'; ab.dataset.on = an ? '1' : '0'; if (ao) ab.dataset.live = '1';
        const cv = document.createElement('canvas'); cv.width = 64; cv.height = 52; cv.style.cssText = 'width:32px;height:26px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); pumpkinTo(q, 11, 15, 7.5); leafTo(q, 24, 12, 5.5, .6, '#D9705F');
        ab.append(cv, document.createTextNode(ao ? 'Autumn Road: '+(an ? 'on' : 'off') : 'Autumn Road: '+AUT_NEED+' medal points'));
        ab.onclick = ev => { if (!ao || !live()) return; REC.au = an ? 0 : 1; saveRec(); autOn = autNow(); closeHelp(); openHelp(3, born, ev && ev.detail === 0 ? 'aut' : undefined); }; card.appendChild(ab); }
      card.appendChild(mk('div', 'font-size:10.5px;line-height:1.2;text-align:center;margin:4px 0 0', 'Stopping early: on the pause screen of Train Tracks or Sunset Dash, Give up'+(TOUCH ? '' : ' (or G)')+', pressed twice, ends the run. Your records stay; it is not counted as finished.'));
    } else if (helpPage == 2) {
      line('Beat the clock.', 'The road and the river you know, with ' + DASH_T + ' seconds on the clock. Reach as many dens as you can before the sun is down.');
      line('No lives.', 'A miss costs no life here. You are dazed for a moment and start again from the bottom while the clock runs on.');
      line('More time.', 'Fill all 5 dens for ' + DASH_SET + ' more seconds. After that everything is faster. The sky gets darker as the clock runs down.');
      line('Points.', 'The same points as on the road, kept on their own: Sunset Dash has its own best score. It gives no tickets and no questions, and a dash is not saved if you close the game.');
      line('New look.', 'Reach ' + DASH_LOOK + ' dens in one dash and your critter can wear the Headband. A gold medal earns the Crown.');
      const pic = mk('div', 'display:flex;align-items:center;justify-content:center;gap:14px;margin:4px 0 2px'); pic.dataset.gp = 'cx-dpic';
      [['watch', 'The clock, where your lives were'], ['band', 'The Headband']].forEach(([k, tx]) => { const d = mk('div', 'font-size:10.5px;font-weight:600;line-height:1.15;display:flex;align-items:center;gap:5px'), cv = document.createElement('canvas'); cv.width = 76; cv.height = 76; cv.style.cssText = 'width:38px;height:38px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2);
        if (k == 'watch') watchTo(q, 19, 21, 12); else { q.translate(19, 20); frogTo(q, 'band', 0, 0); } d.append(cv, document.createTextNode(tx)); pic.appendChild(d); });
      card.appendChild(pic);
      medRow(DMED, medD(), n => n + ' dens', 'cx-dmeds');
      card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your Sunset Dash records on this device'));
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'cx-drec';
      [['Best score', 'db'], ['Most dens in a dash', 'dd'], ['Dashes finished', 'dg']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.1', A.fmt(rn(k))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.drec = k; grid.appendChild(d); });
      card.appendChild(grid);
      const busy = st == 'ready' && resumed, can = (mode == 'd' || dashOpen()) && !busy;
      const note = mk('div', 'font-size:11.5px;font-weight:700;text-align:center;margin:6px 0 0;min-height:14px', !dashOpen() && mode != 'd' ? 'Locked: reach ' + DASH_NEED + ' dens on the road to open Sunset Dash (you have ' + rn('d') + ').' : busy ? 'Finish the game you are in first.' : ''); note.dataset.gp = 'cx-dnote'; card.appendChild(note);
      const go = mk('button', 'display:block;margin:5px auto 0;border:3px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:13.5px;background:#F3C9A0;color:#015640;cursor:'+(can ? 'pointer' : 'default')+';opacity:'+(can ? 1 : .5), mode == 'd' ? 'Back to the road' : 'Start Sunset Dash'); go.dataset.gp = 'cx-dstart'; go.dataset.open = can ? '1' : '0'; go.dataset.live = '1';
      go.onclick = () => { if (!can || !live()) return; closeHelp(); if (mode == 'd') railBack(); else dashStart(); }; card.appendChild(go);
    } else if (helpPage == 1) {
      line('A second crossing.', 'Two train tracks, then two road lanes, then the river. Dens, levels, lives and pickups work the same as on the road.');
      line('Trains.', 'A train is long and fast. Before one comes, the lamp at the edge of its track blinks red and a bell rings. Wait for it, then hop over both tracks.');
      line('Points.', 'The same points as on the road, kept on their own: Train Tracks has its own best score. It gives no tickets and no questions, and a run is not saved if you close the game.');
      line('New look.', 'Finish one Train Tracks level and your critter can wear the Conductor cap. A gold medal earns the Crown.');
      const pic = mk('div', 'display:flex;align-items:center;gap:8px;margin:4px 0 2px'); pic.dataset.gp = 'cx-rpic';
      const tc = document.createElement('canvas'); tc.width = 480; tc.height = 96; tc.style.cssText = 'width:240px;height:48px;display:block;flex:none'; { const q = tc.getContext('2d'); q.scale(2, 2); trainTo(q, 4, 8, 232, 1, 0, .2); } pic.appendChild(tc);
      [[false, 'Lamp off: the track is clear'], [true, 'Lamp red: a train is coming']].forEach(([on, tx]) => { const d = mk('div', 'font-size:10.5px;font-weight:600;line-height:1.15;display:flex;align-items:center;gap:3px'), cv = document.createElement('canvas'); cv.width = 60; cv.height = 64; cv.style.cssText = 'width:30px;height:32px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2); lampTo(q, 15, 20, on); d.append(cv, document.createTextNode(tx)); pic.appendChild(d); });
      card.appendChild(pic);
      medRow(RMED, medR(), n => 'reach level ' + n, 'cx-rmeds');
      card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your Train Tracks records on this device'));
      const grid = mk('div', 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'cx-rrec';
      [['Best score', 'rb'], ['Highest level', 'rl'], ['Dens reached', 'rd'], ['Levels finished', 'rv'], ['Games finished', 'rg']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.1', A.fmt(rn(k))), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rrec = k; grid.appendChild(d); });
      card.appendChild(grid);
      const busy = st == 'ready' && resumed, can = (mode == 'r' || railOpen()) && !busy;
      const note = mk('div', 'font-size:11.5px;font-weight:700;text-align:center;margin:6px 0 0;min-height:14px', !railOpen() && mode != 'r' ? 'Locked: finish level 1 of Critter Crossing to open Train Tracks.' : busy ? 'Finish the game you are in first.' : ''); note.dataset.gp = 'cx-rnote'; card.appendChild(note);
      const go = mk('button', 'display:block;margin:5px auto 0;border:3px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:13.5px;background:#F6E3A1;color:#015640;cursor:'+(can ? 'pointer' : 'default')+';opacity:'+(can ? 1 : .5), mode == 'r' ? 'Back to the road' : 'Start Train Tracks'); go.dataset.gp = 'cx-rstart'; go.dataset.open = can ? '1' : '0'; go.dataset.live = '1';
      go.onclick = () => { if (!can || !live()) return; closeHelp(); if (mode == 'r') railBack(); else railStart(); }; card.appendChild(go);
    } else {
    line('Hop.', 'Arrow keys or W A S D hop one step. On a touch screen swipe, or tap to hop forward. Enter or the round button by your score pauses the game.');
    line('Road and river.', 'Wait for a gap in the traffic. You cannot swim: ride the logs and the turtles, and hop off before the edge.');
    line('Dens.', 'Hop into an empty den at the top. The hedge and a taken den cost a life. Reach all 5 to finish the level.');
    line('Levels.', 'From level 2 some turtles dive (a dashed ring warns you). From level 3 gators swim: ride the back, never the jaws. Every level is faster.');
    line('Points.', '10 a row, 100 times the level for a den, 500 times the level for all 5 dens, plus one more life.');
    line('Lives.', 'You start with '+A.lives(A.D(5,4,3)+A.U('life'))+'. After a miss you start again from the bottom. Your dens stay.');
    const ig = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:3px 0 0'); ig.dataset.gp = 'cx-things';
    [['fly', 'Firefly in a den: reach it for +200'], ['shield', 'Shield on the grass: saves you once'], ['slow', 'Hourglass on the grass: 6 slow seconds']].forEach(([k, tx]) => { const d = mk('div', 'font-size:10.5px;font-weight:600;line-height:1.15;display:flex;align-items:center;gap:4px'), cv = document.createElement('canvas'); cv.width = 60; cv.height = 60; cv.style.cssText = 'width:30px;height:30px;display:block;flex:none'; const q = cv.getContext('2d'); q.scale(2, 2);
      if (k == 'fly') fireflyTo(q, 15, 17, 6, true); else token(q, k, 15, 15, 12); d.dataset.thing = k; d.append(cv, document.createTextNode(tx)); ig.appendChild(d); });
    card.appendChild(ig);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your records on this device'));
    const grid = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); grid.dataset.gp = 'cx-rec';
    [['Best score', rn('bs'), 'bs'], ['Highest level', rn('bl'), 'bl'], ['Dens reached', rn('d'), 'd'], ['Fireflies', rn('f'), 'f'], ['Levels finished', rn('lv'), 'lv'], ['Games finished', rn('g'), 'g']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:1px 2px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.1', A.fmt(v)), mk('div', 'font-size:10px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid.appendChild(d); });
    card.appendChild(grid);
    card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', 'Your critter (a better best score earns more)'));
    const row = mk('div', 'display:grid;grid-template-columns:repeat('+SK.length+',1fr);gap:3px'); const cur = skNow();
    SK.forEach(e => { const open = skOpen(e), bt = mk('button', 'border:'+(cur == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(cur == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:2px 1px;font-family:'+A.font+';font-weight:700;font-size:9px;white-space:nowrap;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; if (open) bt.dataset.live = '1'; bt.dataset.open = open ? '1' : '0';
      const cv = document.createElement('canvas'); cv.width = 68; cv.height = 64; cv.style.cssText = 'width:34px;height:32px;display:block;margin:0 auto'; const q = cv.getContext('2d'); q.scale(2, 2); q.translate(17, 16); frogTo(q, e.k, 0, 0);
      bt.append(cv, mk('div', '', open ? e.n : e.crown ? 'Gold medal' : e.dash ? DASH_LOOK+' dash dens' : e.rail ? 'A train level' : e.need.toLocaleString('en-US')+' points')); if (open) bt.onclick = ev => { if (!live()) return; REC.sk = e.k; saveRec(); closeHelp(); openHelp(0, born, ev && ev.detail === 0 ? 'sk:'+e.k : undefined); }; row.appendChild(bt); });
    card.appendChild(row);
    }
    const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 24px;font-family:'+A.font+';font-weight:700;font-size:13.5px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'cx-ok'; ok.dataset.live = '1'; ok.onclick = () => { if (live()) closeHelp(); }; card.appendChild(ok);
    helpEl.appendChild(card); { const stl = document.createElement('style'); stl.textContent = '[data-gp=cx-card] button:focus-visible{outline:3px solid #E08A4A;outline-offset:1px}'; helpEl.appendChild(stl); } wrap.appendChild(helpEl);
    // 43n: opened with H the card takes the focus (Tab then lands on its first button); a tab or look pressed with the keyboard keeps the focus on itself
    try { if (foc === true) { card.tabIndex = -1; card.style.outline = 'none'; card.focus({preventScroll:true}); } else if (typeof foc == 'number') { const t = card.querySelector('[data-gp=cx-tab'+foc+']'); if (t) t.focus({preventScroll:true}); } else if (typeof foc == 'string') { const t = card.querySelector(foc == 'lamp' ? '[data-gp=cx-lamp]' : foc == 'aut' ? '[data-gp=cx-aut]' : '[data-sk='+foc.slice(3)+']'); if (t) t.focus({preventScroll:true}); } } catch(e) {} };
  // 41o: Train Tracks starts from the start or end screen only (never over a waiting game), and goes back the same way
  const railStart = () => { if (st == 'play' || overT > 0 || helpOpen || (st == 'ready' && resumed) || !railOpen()) return false; mode = 'r'; learn = false; prob = null; denLab = []; reset(); st = 'play'; best0 = rn('rb'); track(); say('TRAIN TRACKS', 'A lamp blinks before a train comes', 2.6); return true; };
  const dashStart = () => { if (st == 'play' || overT > 0 || helpOpen || (st == 'ready' && resumed) || !dashOpen()) return false; mode = 'd'; learn = false; prob = null; denLab = []; reset(); st = 'play'; best0 = rn('db'); track(); say('SUNSET DASH', DASH_T + ' seconds: reach as many dens as you can', 2.6); return true; };
  const dbPress = () => { if (overT > 0) return; if (dashOpen()) dashStart(); else openHelp(2); };
  const railBack = () => { if (st == 'play' || overT > 0 || helpOpen || mode == 'c' || (st == 'ready' && resumed)) return false; mode = 'c'; learn = learn0; reset(); st = 'ready'; return true; };
  const rbPress = () => { if (overT > 0) return; if (mode != 'c') railBack(); else if (railOpen()) railStart(); else openHelp(1); };
  // 41o: a pause is the PAUSED screen the game already had for a loaded save (nothing moves, the next press goes on)
  const pause = () => { if (st != 'play' || helpOpen) return false; st = 'ready'; resumed = true; paused = true; pd = null; overT = .35; arm = 0; return true; };
  const onBlur = () => { pause(); }, onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  // 41o: a save is checked before it is used. One that fails is never loaded and is handed back as it was until a new Critter Crossing game starts.
  const okSnap = o => !!o && typeof o == 'object' && Number.isFinite(o.level) && o.level >= 1 && o.level < 1e5 && Number.isFinite(o.score) && o.score >= 0 && o.score < 1e13 && Number.isFinite(o.lives) && o.lives >= 1;
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key starts a game under it
  const helpKey = e => { if (!helpOpen) return; if (e.key == 'Enter' || e.key == ' ') { const f = document.activeElement; let lv = false; try { lv = !!f && !!helpEl && helpEl.contains(f) && !!f.dataset.live && f.matches(':focus-visible'); } catch(e2) {} if (lv) { e.stopPropagation(); e.stopImmediatePropagation(); return; } }   /* 43n: Enter or Space on a card button reached with Tab presses it (they used to close the card) */
    if (e.key == 'Tab') { const bs = helpEl ? [...helpEl.querySelectorAll('[data-live]')].filter(x => x.dataset.open != '0') : []; if (bs.length) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const i = bs.indexOf(document.activeElement), j = i < 0 ? (e.shiftKey ? bs.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length; try { bs[j].focus({preventScroll:true}); } catch(e2) {} } return; }   /* 45h: Tab and Shift+Tab go round inside the card, shut buttons are skipped */
    if (/^[hH]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) closeHelp(); return; }   /* 45h: H closes the card it opened */
    if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } };
  window.addEventListener('keydown', helpKey, true);

  reset();
  const R = api.resume; if (R && typeof R == 'object' && R.level && !okSnap(R)) badSnap = R;
  else if (R && R.level) { level = Math.floor(R.level); score = Math.floor(R.score); lives = Math.max(1, A.lives(R.lives)); dens = Array.isArray(R.dens) && R.dens.length == 5 ? R.dens.map(v => v ? 1 : 0) : [0,0,0,0,0]; if (dens.every(Boolean)) dens = [0,0,0,0,0]; shieldN = Math.max(0, Math.floor(+R.shieldN || 0)); lanes = mkLanes(); respawn(); api.score(score); resumed = true; newProb();
    const n0 = k => Math.max(0, Math.floor(+R[k] || 0)); crossed = n0('crossed'); flies = n0('flies'); lostN = n0('lostN'); }
  // a game starts (or a saved one goes on) unless the card is open or the end screen has only just appeared (0.7 s)
  const begin = () => { if (helpOpen || overT > 0 || st == 'play') return; const fresh = st == 'dead' || !resumed; if (st == 'dead') reset(); if (fresh && mode == 'c') badSnap = null; st = 'play'; paused = false; arm = 0; best0 = rn(bk()); track(); };
  const offK = A.keys(e=>{ if (helpOpen) return; const k = e.key.length==1 ? e.key.toLowerCase() : e.key;
    if (st!='play') { if ((k==' ' || k=='Enter') && !e.repeat) begin(); else if (k == 'h' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !(st == 'ready' && resumed)) openHelp(0, 0, true); else if (k == 'g' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) giveUp(); return; }   /* 47d: G gives up on the pause screen of a side game (read inside this game only) */
    if (k == 'Enter') { if (!e.repeat) pause(); return; }   /* 43n: Enter pauses (read inside this game only) */
    const m = {ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]}[k]; if (m && !e.repeat) hop(m[0],m[1]); });
  // 39f: a press on the start or end screen starts (or opens the card); in play a tap hops forward and a mouse drag hops the way it went (a finger swipe comes from the arcade as an arrow key)
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*w/r.width, y:(e.clientY - r.top)*h/r.height}; };
  let pd = null;
  c.addEventListener('pointerdown', e => { if (helpOpen) return; const q = pt(e), inb = (B2, pad) => q.x >= B2.x - pad && q.x <= B2.x + B2.w + pad && q.y >= B2.y - pad && q.y <= B2.y + B2.h + pad;
    if (st != 'play') { if (gbShow() && inb(GB, 0)) { giveUp(); return; } if (inb(HB, 0)) { openHelp(0); return; } if (showRB() && inb(RB, 0)) { rbPress(); return; } if (showDB() && inb(DB, 0)) { dbPress(); return; } begin(); return; }
    if (inb(PB, 6)) { pause(); return; }
    pd = {x:e.clientX, y:e.clientY, t:performance.now()}; });
  c.addEventListener('pointerup', e => { if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y, d = Math.hypot(dx, dy), ms = performance.now() - pd.t; pd = null; if (st != 'play' || helpOpen) return;
    if (d < 14 && ms < 450) hop(0, -1); else if (d >= 28 && e.pointerType == 'mouse') { if (Math.abs(dx) > Math.abs(dy)) hop(dx > 0 ? 1 : -1, 0); else hop(0, dy > 0 ? 1 : -1); } });
  c.addEventListener('pointercancel', () => { pd = null; });
  const offL = A.loop(dt=>{ A.mood(() => ({danger: st=="play" && lives==1, boss: false})); if (st=='play') tick(dt); fxStep(dt); draw(); });
  // 39f: the snapshot gained this game's three counters (dens reached, fireflies, misses); an old one without them loads with zeros
  // 41o: a Train Tracks run is never the saved game; a save that failed its check is handed back instead of being dropped
  const snapFn = () => mode == 'c' && (st=='play' || (st=='ready' && resumed)) ? {level,score,lives,dens:dens.slice(),shieldN,crossed,flies,lostN} : badSnap;
  api.snap && api.snap(snapFn);
  A._dbg = A._dbg || {}; A._dbg.cross = { gp: () => ({st, level, score, lives, dens:dens.slice(), px, pr, furthest, shieldN, slowT, deadT, deadMsg, overT, crossed, flies, lostN, pops:pops.map(q => q.txt), sparks:sparks.length, shT, ban:banner && banner.t > 0 ? banner.txt : '', banSub:banner && banner.t > 0 ? banner.sub || '' : '', banQ:banQ.map(q => q.txt), helpOpen, HB, rec:REC, recBad, look:skNow(), newSk, newBest, resumed, face, hopA, pickup:pickup && {x:pickup.x, kind:pickup.kind}, fly:fly ? fly.i : -1, isTouch:TOUCH, mode, paused, dashT, DB, showDB:showDB(), dashOpen:dashOpen(), rip:rip.length, DASH_T, DASH_SET, DASH_NEED, DASH_LOOK, DMED, RMED, medD:medD(), medR:medR(), medUp, dusk:duskK(), crown:crownHas(), MDS:MDS.map(e => ({k:e.k, n:e.n, lim:e.lim.slice()})), md:MDS.map(mdOf), mpts:mPts(), LAMP_NEED, lampOpen:lampOpen(), lampOn, newMd, newMdN, lampNew, gave, GB, gbShow:gbShow(), LAMPX, arm, closeN, closeAt:closeAt(), AUT_NEED, autOpen:autOpen(), autOn, autNew, bgKind, foc:(() => { const f = document.activeElement; return f && helpEl && helpEl.contains(f) ? (f.dataset.gp || (f.dataset.sk ? 'sk:'+f.dataset.sk : f.tagName)) : ''; })(), fv:(() => { try { const f = document.activeElement; return !!f && !!helpEl && helpEl.contains(f) && f.matches(':focus-visible'); } catch(e) { return false; } })(), railOpen:railOpen(), helpPage, bad:!!badSnap, warn:Object.assign({}, warnT), puffs:puffs.length, PB, RB, showRB:showRB(), time, lanes:lanes.map(l => [l.r, l.kind, l.objs.length, l.sp])}),
    help: pg => openHelp(pg), dash: () => dashStart(), art: {watchTo, frogTo, medalTo, lanternTo, leafTo, pumpkinTo}, giveUp: () => giveUp(), rail: () => railStart(), back: () => railBack(), pause: () => pause(), snapNow: () => snapFn(), objs: r => { const l = laneOf(r); return l ? l.objs.map(o => ({x:o.x, len:o.len})) : null; }, laneSet: (r, list) => { const l = laneOf(r); l.objs = list.map(o => ({x:o.x, len:o.len || l.len, ph:0, dive:false})); },
    set: o => { if (o.px != null) px = o.px; if (o.pr != null) { pr = o.pr; furthest = Math.min(furthest, pr); } if (o.lives != null) lives = o.lives; if (o.overT != null) overT = o.overT; if (o.score != null) { score = o.score; api.score(score); } if (o.level != null) { level = o.level; lanes = mkLanes(); } if (o.shieldN != null) shieldN = o.shieldN; if (o.dashT != null) dashT = o.dashT; if (o.slowT != null) slowT = o.slowT; if (o.dens) dens = o.dens.slice(); if (o.pickup !== undefined) pickup = o.pickup; if (o.fly !== undefined) { fly = o.fly == null ? null : {i:o.fly, t:5}; flyT = 99; } if (o.time != null) time = o.time; if (o.arm != null) arm = o.arm; if (o.rec) { Object.assign(REC, o.rec); saveRec(); lampOn = lampNow(); autOn = autNow(); } if (o.quiet) { md0 = MDS.map(mdOf); pts0 = mPts(); lampOn = lampNow(); autOn = autNow(); } if (o.sp) { const l = laneOf(o.sp[0]); if (l) l.sp = o.sp[1]; } },
    // stop every lane; put things in lane r at these x places (an empty list clears the lane)
    still: () => { lanes.forEach(l => { l.sp = 0; }); }, lane: (r, xs) => { const l = laneOf(r); l.objs = xs.map(x => ({x, len:l.len, ph:0, dive:false})); },
    snap: () => ({level,score,lives,dens,shieldN,crossed,flies,lostN}) };
  return ()=>{ offK(); offL(); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); try { delete A._dbg.cross; } catch(e) {} };
}});

// ================= TIMBER STACK (falling blocks) =================
A.register('stack', { mount(host, api){
  // 40e (Games Polish, lap 1): the canvas sits in a centred wrapper that also holds the How to play card
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;width:480px;height:480px;margin:0 auto'; wrap.dataset.gp = 'ts-wrap'; host.appendChild(wrap);
  const {c,g,w,h} = A.canvas(wrap), CW = 10, CH = 20, S = 22, BX = 20, BY = 20; c.style.touchAction = 'none';
  const SH = {I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]],B:[[1]]};
  const COL = {I:'#6FA8CF',O:'#E0B84A',T:'#A98BC2',S:'#6FA65A',Z:'#C9584A',J:'#4F6F9A',L:'#D98A4A',B:'#8A3B2A',G:'#8C7B62',W:'#5B7482'};   // 42p: G = a jammed log (Log Jam only)
  let grid, cur, next = [], hold = null, canHold = true, score = 0, lines = 0, level = 1, saws = 1, st = 'ready', dropT = 0, lockT = 0, resumed = false, bag = [], quizzing = false, chances = 1;

  // ---- 40e (Games Polish, lap 1): drawn sawmill board, timber blocks, feel, records, looks, How to play card ----
  const INK = '#2B2A26', TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0), HB = {x:w/2 - 72, y:h - 118, w:144, h:36}, low = () => !!A.lowFx;
  const rr = (q, x, y, W, H, r) => { q.beginPath(); if (q.roundRect) q.roundRect(x, y, W, H, r); else q.rect(x, y, W, H); };
  const mix = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), ch = s => Math.round(((pa>>s)&255) + (((pb>>s)&255) - ((pa>>s)&255))*k); return '#' + ((1<<24) | (ch(16)<<16) | (ch(8)<<8) | ch(0)).toString(16).slice(1); };
  // records live on this device only (like wl-lumber-rec). They only ever go up.
  let REC = {}, recBad = false; try { const raw = localStorage.getItem('wl-stack-rec'); if (raw) { const o = JSON.parse(raw); if (o && typeof o == 'object' && !Array.isArray(o)) REC = o; else recBad = true; } } catch(e) { recBad = true; }
  const rn = k => { const v = Number(REC[k]); return v === v && v > 0 && v < 1e15 ? Math.floor(v) : 0; };
  const saveRec = () => { if (recBad) return; try { localStorage.setItem('wl-stack-rec', JSON.stringify(REC)); } catch(e) {} };
  const up = (k, v) => { if (v > rn(k)) REC[k] = Math.floor(v); }, inc = (k, n) => { REC[k] = rn(k) + (n || 1); };
  // 46d (Games Polish, lap 4): bronze, silver and gold medals in the three games, worked out each time from records that already exist (nothing new is stored)
  const MD = [{k:'c', n:'Timber Stack', rec:'bs', lim:[1500, 6000, 15000]}, {k:'j', n:'Log Jam', rec:'jb', lim:[1800, 1050, 600], lo:1}, {k:'s', n:'Sawmill Sprint', rec:'sb', lim:[2400, 1500, 1000], lo:1}], MN = ['', 'Bronze', 'Silver', 'Gold'], NEED_M = 5;
  const medalOf = e => { const v = rn(e.rec); let m = 0; if (v) e.lim.forEach((L, i) => { if (e.lo ? v <= L : v >= L) m = i + 1; }); return m; };
  const fmtN = v => String(v).replace(/\B(?=(\d{3})+$)/g, ',');
  const mPts = () => MD.reduce((a, e) => a + medalOf(e), 0);   // bronze 1, silver 2, gold 3
  const SK = [{k:'pine', n:'Pine Planks', need:0}, {k:'birch', n:'Birch', need:15}, {k:'moss', n:'Mossy Logs', need:40}, {k:'gold', n:'Gold Star', need:80}, {k:'drift', n:'Driftwood', need:3, m:1}, {k:'cedar', n:'Cedar', need:3, m:2}, {k:'iron', n:'Ironwood', need:NEED_M, m:3}, {k:'paint', n:'Painted', need:2, m:4}, {k:'carve', n:'Carved', need:2, m:5}];   // looks, earned by the most lines cleared in one game
  const has = e => (e.m == 5 ? rn('hg') : e.m == 4 ? rn('dg') : e.m == 3 ? mPts() : e.m == 2 ? rn('sg') : e.m ? rn('jg') : rn('bl')) >= e.need;   // 44l: an m:2 look is earned by finished sprints;   // 42p: an m look is earned by cleared Log Jams
  const skNow = () => { const e = SK.find(q => q.k == REC.sk); return e && has(e) ? e.k : 'pine'; };
  let skin = skNow(), helpOpen = false, helpEl = null, overT = 0, pops = [], parts = [], shT = 0, newSk = '', pb0 = rn('bs'), saidBest = false, ban = null, banQ = [], flashes = [], trail = null, lockFx = null, sawFx = 0, sawMsgT = 0, badSave = null, quizDie = false, rf = 0, re = 0, rs = 0, dbgHold = false, pd = null, tm = 0;
  let mode = 'c', pausedF = false, readyT = 0, jT = 0, jEnd = 0, jWon = false, jNew = false, helpPage = 0, bgJ = null;   // 42p (Games Polish, lap 2): pause, Log Jam
  const pop = (x, y, txt, col) => { pops.push({x:Math.max(BX + 40, Math.min(BX + CW*S - 40, x)), y:Math.max(BY + 20, y), txt, c:col || '#FBF7EE', t:1}); if (pops.length > 8) pops.shift(); };
  let saidLog = []; const say = (txt, sub) => { saidLog.push(txt); if (saidLog.length > 12) saidLog.shift(); sub = sub || ''; if ((ban && ban.txt == txt && ban.sub == sub) || banQ.some(b => b.txt == txt && b.sub == sub)) return; if (banQ.length < 6) banQ.push({txt, sub}); };   // 48h: six wait (were four), and a line already showing or waiting is not said twice
  const spark = (x, y, n, col) => { if (low()) return; for (let i = 0; i < n; i++) parts.push({x, y, vx:(Math.random() - .5)*260, vy:-40 - Math.random()*190, t:.5, c:col || '#F6D45A', r:1.6 + Math.random()*2}); if (parts.length > 140) parts.splice(0, parts.length - 140); };
  let newMd = 0, fallFx = null, bgT = [];
  // 48h (Games Polish, lap 5): DEEP JAM (eight rows of sunken logs with two gaps each; own records db / dg / dr; pays nothing, never saved), Give up on the pause screen of a jam or a sprint, the Painted timber, the small medal next to TIME
  let deep = false, sureT = 0, left = false, bgD = null; const DN = 8, NEED_D = 2, DP = {x:w/2 - 150, y:296, w:144, h:32}, DQ = {x:w/2 + 6, y:296, w:144, h:32}, GB = {x:w/2 - 110, y:296, w:220, h:32};
  // 50q (Games Polish, lap 6): LONG HAUL (a sprint of forty lines; own records hb / hg / hr; pays nothing, never saved, no medal), the Carved timber, a mark on the bar that runs at the pace of your best time, the medal line is a button
  let haul = false, mlB = null, pressing = false; const LN = 40, NEED_L = 2;
  const lOpen = () => rn('sg') >= NEED_L, hOn = () => mode == 's' && haul, sn = () => hOn() ? LN : SN, lpOn = () => mode == 's' && !pausedF && (st == 'ready' || (st == 'dead' && overT <= 0));
  const bestK = () => mode == 'j' ? (deep ? 'db' : 'jb') : haul ? 'hb' : 'sb';
  const ghost = () => { const b = mode == 'c' ? 0 : rn(bestK()); return b > 0 ? Math.min(1, jT*10/b) : -1; };   // where a steady round at your best time would be now (0 to 1), -1 with no best time yet
  const pickLong = v => { if (!lpOn() || overT > 0 || helpOpen || quizzing) return false; v = !!v; if (v && !lOpen()) { openHelp(2); return false; } if (v == haul) return false; haul = v; reset(); st = 'ready'; return true; };
  const dOpen = () => rn('jg') >= NEED_D, jr = () => deep ? DN : JR, inB = (q, b) => q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h;
  const gbOn = () => pausedF && mode != 'c' && st == 'ready', dpOn = () => mode == 'j' && !pausedF && (st == 'ready' || (st == 'dead' && overT <= 0));
  const giveUp = () => { if (!gbOn() || overT > 0 || helpOpen || quizzing) return false; if (sureT <= 0) { sureT = 3; return false; } sureT = 0; left = true; pausedF = false; st = 'dead'; overT = .7; jWon = false; jNew = false; newSk = ''; newMd = 0; rep = null; A.sfx('over'); return true; };   // a round you give up is not counted
  const pickDeep = v => { if (!dpOn() || overT > 0 || helpOpen || quizzing) return false; v = !!v; if (v && !dOpen()) { openHelp(1); return false; } if (v == deep) return false; deep = v; reset(); st = 'ready'; return true; };
  const pace = () => { const e = MD[mode == 'j' ? 1 : 2]; let m = 0; e.lim.forEach((L, i) => { if (jT*10 <= L) m = i + 1; }); return m; };   // the medal the running time still earns
  const gotMedal = (e, m0, p0) => { const m1 = medalOf(e); if (m1 <= m0) return; newMd = m1; say(MN[m1].toUpperCase() + ' MEDAL', e.n); try { A.tone(660, .1, 'triangle', .05, .25); A.tone(990, .16, 'triangle', .05, .37); } catch(x) {}
    if (p0 < NEED_M && mPts() >= NEED_M) { REC.sk = 'iron'; skin = 'iron'; newSk = 'Ironwood'; say('NEW LOOK', 'Ironwood'); } };
  // the rows above a cleared row are seen falling into place (looks only: the rules have already moved them; Animations on only)
  const fallSet = full => { if (low()) { fallFx = null; return; } const keep = [], n = full.length, sh = Array(CH).fill(0); for (let r = 0; r < CH; r++) if (!full.includes(r)) keep.push(r); for (let r = n; r < CH; r++) sh[r] = r - keep[r - n]; fallFx = {sh, t:.24}; };
  const tierOf = () => mode != 'c' ? 0 : level >= 7 ? 3 : level >= 5 ? 2 : level >= 3 ? 1 : 0;
  // the hooks the old rule lines call: they only count, draw and make sound
  const onClear = (full, n, pts) => { flashes.push({rows:full.slice(), t:.38}); lockFx = null; fallSet(full); pop(BX + CW*S/2, BY + full[0]*S, '+' + A.fmt(pts), n >= 4 ? '#F6D45A' : '#FBF7EE');
    full.forEach(r => { for (let i = 0; i < 5; i++) spark(BX + (i*2 + 1)*S, BY + r*S + S/2, 2, n >= 4 ? '#F6D45A' : '#FBF7EE'); }); if (n >= 2 && !low()) shT = Math.min(.3, .08*n);
    try { A.tone(520 + n*90, .08, 'triangle', .05); } catch(e) {}
    inc('ln', n); if (n >= 4) { inc('f4'); rf++; } let got = null;
    if (!A.immortal) { const pb = rn('bl'); up('bl', lines); up('lv', level); for (const e of SK) if (e.need && !e.m && lines >= e.need && pb < e.need) got = e; }
    if (got) { REC.sk = got.k; skin = got.k; newSk = got.n; say('NEW LOOK', got.n); }
    saveRec(); };
  const onScore = () => { if (!A.immortal && pb0 > 0 && score > pb0 && !saidBest) { saidBest = true; say('NEW BEST SCORE'); }
    if (!A.immortal && mode == 'c') { const e = MD[0], m0 = medalOf(e); if (m0 < 3 && score >= e.lim[m0]) { const p0 = mPts(); up('bs', score); gotMedal(e, m0, p0); saveRec(); } } };   // 46d: the score that earns a medal is written down at once (records only go up)
  const endRun = () => { overT = .7; inc('g'); if (!A.immortal) { up('bs', score); up('bl', lines); up('lv', level); } saveRec(); if (!low()) shT = .3; };

  // ---- the rules (the old lines; banners go through say(), the hooks are marked 40e) ----
  const edu = ok => { try { api.edu && api.edu(ok); } catch(e){} };
  const draw7 = () => { if (!bag.length) bag = 'IOTSZJL'.split('').sort(()=>Math.random()-.5); const k = bag.pop(); return level>=2 && Math.random()<A.D(.09,.07,.05) ? 'B' : k; };
  const rot = m => m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const rotL = m => m[0].map((_,i)=>m.map(r=>r[r.length-1-i]));
  const fits = (m,x,y) => m.every((row,r)=>row.every((v,c)=>!v || (x+c>=0 && x+c<CW && y+r<CH && (y+r<0 || !grid[y+r][x+c]))));
  const spawnP = (k) => { k = k || next.shift(); while (next.length<3) next.push(draw7()); cur = {k,m:SH[k].map(r=>r.slice()),x:Math.floor((CW-SH[k][0].length)/2),y:0}; lockT = 0; dropT = 0;
    if (mode != 'c') { if (!fits(cur.m,cur.x,cur.y) && st != 'dead') (mode == 'j' ? endJ : endS)(false); return; }   // 42p: a Log Jam round has no second chance, no stat and pays nothing
    if (!fits(cur.m,cur.x,cur.y) && A.immortal) { for (let i=0;i<8;i++) { grid.pop(); grid.unshift(Array(CW).fill(0)); } say('IMMORTAL','Eight rows cleared'); }
    if (!fits(cur.m,cur.x,cur.y)) { const die = () => { st = 'dead'; A.sfx('over'); stat(api,'stackLines',lines); endRun(); /* 40e */ api.over(score); };
      if (A.learnOn() && chances>0) { chances--; quizzing = true; quizDie = true; A.quiz(host,'STACKED OUT: ANSWER FOR A SECOND CHANCE',ok=>{ quizzing = false; quizDie = false; edu(ok); if (ok) { for (let i=0;i<5;i++) { grid.pop(); grid.unshift(Array(CW).fill(0)); } say('SECOND CHANCE','Five rows cleared'); if (!fits(cur.m,cur.x,cur.y)) die(); } else die(); }); }
      else die(); } };
  const reset = () => { grid = [...Array(CH)].map(()=>Array(CW).fill(0)); if (mode == 'j') jamFill(); score = 0; lines = 0; level = 1; saws = mode != 'c' ? 0 : 1+A.U('saw'); rep = null; pausedF = false; readyT = 0; jT = 0; jEnd = 0; jWon = false; jNew = false; left = false; sureT = 0; hold = null; canHold = true; bag = []; next = [draw7(),draw7(),draw7()]; resumed = false;
    rf = 0; re = 0; rs = 0; newSk = ''; newMd = 0; fallFx = null; pb0 = rn('bs'); saidBest = false; ban = null; banQ = []; pops = []; parts = []; flashes = []; trail = null; lockFx = null; sawFx = 0; sawMsgT = 0;
    spawnP(); if (mode == 'c') api.score(0); };
  const clearLines = () => { const full = []; for (let r=0;r<CH;r++) if (grid[r].every(v=>v)) full.push(r); if (!full.length) return;
    if (mode == 'j') return clearJ(full);   // 42p
    if (mode == 's') return clearS(full);   // 44l
    full.forEach(r=>{ grid.splice(r,1); grid.unshift(Array(CW).fill(0)); }); const n = full.length, before = lines; lines += n;
    const pts = [0,100,300,500,800][Math.min(4,n)]*level; score += pts; if (n>=4) say('TIMBER!','Four lines at once');
    const nl = 1 + Math.floor(lines/10); if (nl>level) { level = nl; say('LEVEL '+level, level==2?'Ember blocks appear: they burn a 3 by 3 hole':'Faster drops'); }
    if (A.learnOn() && Math.floor(lines/5) > Math.floor(before/5)) { quizzing = true; A.quiz(host,'BONUS: ANSWER FOR A SAW',ok=>{ quizzing = false; edu(ok); if (ok) { saws++; say('+1 SAW'); } }); }
    const gained = Math.floor(lines/10) - Math.floor(before/10); if (gained>0) { chances += gained; saws += gained; sawMsgT = .9; /* 40e: was a timer that also ran after the game was closed */ }
    stat(api,'stackMulti',n); stat(api,'stackLines',lines); api.score(score); A.sfx(n>=4?'win':'point'); onClear(full, n, pts); onScore(); /* 40e */ };
  const lock = () => { const ember = cur.k=='B';
    lockFx = {cells:[], t:.16}; cur.m.forEach((row,r)=>row.forEach((v,c)=>{ if (v && cur.y+r>=0) { grid[cur.y+r][cur.x+c] = cur.k; lockFx.cells.push([cur.x+c, cur.y+r]); } }));
    if (ember) { let n = 0; for (let r=cur.y-1;r<=cur.y+1;r++) for (let c=cur.x-1;c<=cur.x+1;c++) if (r>=0 && r<CH && c>=0 && c<CW && grid[r][c]) { grid[r][c] = 0; n++; }
      score += n*15*level; api.score(score); A.tone(90,.25,'sawtooth',.07); say('EMBER BURN', n+' blocks burned');
      lockFx = null; re += n; inc('em', n); pop(BX + cur.x*S + S/2, BY + cur.y*S, '+' + A.fmt(n*15*level), '#F2A65A'); spark(BX + cur.x*S + S/2, BY + cur.y*S + S/2, 14, '#F2A65A'); if (!low()) shT = .18; onScore(); /* 40e */ }
    else A.sfx('blip');
    clearLines(); canHold = true; spawnP(); };
  const move = dx => { if (fits(cur.m,cur.x+dx,cur.y)) { cur.x += dx; lockT = Math.min(lockT,.25); } };
  const turn = d => { const m2 = d>0 ? rot(cur.m) : rotL(cur.m), ups = fits(cur.m,cur.x,cur.y+1) ? [0] : cur.k == 'I' ? [0,-1,-2,-3] : [0,-1];   // 44l: a piece that lies on something may step up to turn (it could not turn there at all)
    for (const dy of ups) for (const k of [0,-1,1,-2,2]) if (fits(m2,cur.x+k,cur.y+dy)) { cur.m = m2; cur.x += k; cur.y += dy; lockT = Math.min(lockT,.25); A.sfx('flip'); return; } };
  const soft = () => { if (fits(cur.m,cur.x,cur.y+1)) { cur.y++; dropT = 0; if (mode == 'c') { score += 1; api.score(score); onScore(); } } };
  const hard = () => { let n = 0; const y0 = cur.y; while (fits(cur.m,cur.x,cur.y+1)) { cur.y++; n++; } if (mode == 'c') { score += n*2; api.score(score); }
    if (n > 1 && !low()) { trail = {k:cur.k, t:.2, cols:[]}; cur.m[0].forEach((_, cc) => { let top = -1; cur.m.forEach((row, r) => { if (row[cc] && top < 0) top = r; }); if (top >= 0) trail.cols.push([cur.x + cc, y0 + top, cur.y + top]); }); shT = Math.max(shT, .07); }   /* 40e */
    if (mode == 'c') onScore(); lock(); };
  const doHold = () => { if (!canHold) return A.sfx('bad'); const k = cur.k; if (hold) spawnP(hold); else spawnP(); hold = k; canHold = false; A.sfx('flip'); };
  const saw = () => { if (mode != 'c') { pop(BX + CW*S/2, BY + 60, mode == 'j' ? 'No saws in a Log Jam' : 'No saws in a sprint', '#F2B0A0'); return A.sfx('bad'); } if (saws<=0) { pop(BX + CW*S/2, BY + CH*S - 30, 'No saws left', '#F2B0A0'); return A.sfx('bad'); } saws--; grid.pop(); grid.unshift(Array(CW).fill(0)); while (!fits(cur.m,cur.x,cur.y) && cur.y>-2) cur.y--; score += 50*level; api.score(score); A.tone(300,.2,'sawtooth',.05); say('SAWED', saws + (saws == 1 ? ' saw left' : ' saws left'));
    rs++; inc('sw'); sawFx = .42; lockFx = null; fallSet([CH - 1]); pop(BX + CW*S/2, BY + CH*S - 30, '+' + A.fmt(50*level)); for (let i = 0; i < 6; i++) spark(BX + (i*2 - 1)*S + S, BY + CH*S - 6, 2, '#E8C98A'); onScore(); /* 40e */ };
  const tick = dt => { dropT += dt; const iv = mode != 'c' ? .5 : Math.max(.05,.8*Math.pow(.84,level-1))*A.D(1.25,1,.8);
    if (sawMsgT > 0) { sawMsgT -= dt; if (sawMsgT <= 0) say('+1 SAW', TOUCH ? 'The Saw button cuts off the bottom row' : 'Press X to saw off the bottom row'); }
    if (dbgHold) return;
    if (dropT>=iv) { dropT = 0; if (fits(cur.m,cur.x,cur.y+1)) cur.y++; }
    if (!fits(cur.m,cur.x,cur.y+1)) { lockT += dt; if (lockT>.5) lock(); } else lockT = 0; };

  // ---- drawing ----
  const starAt = (q, x, y, R) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? R*.45 : R; q.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } q.closePath(); };
  // one timber block, 22 by 22 at x,y (sc scales it for the small pictures). The look changes the wood, never the colour or the shape.
  const cellAt = (q, x, y, k, sk, sc) => { q.save(); q.translate(x, y); if (sc) q.scale(sc, sc); const col = COL[k] || '#999';
    q.fillStyle = INK; rr(q, 0, 0, 22, 22, 4.5); q.fill();
    if (k == 'B') { q.fillStyle = col; rr(q, 1.6, 1.6, 18.8, 18.8, 3.2); q.fill(); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 1.3;
      q.fillStyle = '#E8823F'; q.beginPath(); q.moveTo(11, 3.2); q.quadraticCurveTo(17.5, 9.5, 16.4, 14.2); q.quadraticCurveTo(15.6, 18.8, 11, 18.8); q.quadraticCurveTo(6.2, 18.8, 5.6, 14.2); q.quadraticCurveTo(5.2, 11.4, 7.6, 9.2); q.quadraticCurveTo(8.2, 11.6, 9.4, 11); q.quadraticCurveTo(9, 6.6, 11, 3.2); q.closePath(); q.fill(); q.stroke();
      q.fillStyle = '#F6D45A'; q.beginPath(); q.moveTo(11.2, 10.4); q.quadraticCurveTo(14, 13.4, 13.4, 15.4); q.quadraticCurveTo(12.8, 17.4, 11, 17.4); q.quadraticCurveTo(8.8, 17.4, 8.6, 15.2); q.quadraticCurveTo(8.6, 13.2, 11.2, 10.4); q.closePath(); q.fill(); q.restore(); return; }
    if (k == 'G') { q.fillStyle = col; rr(q, 1.6, 1.6, 18.8, 18.8, 3.2); q.fill(); q.fillStyle = '#B9A888'; q.beginPath(); q.arc(11, 11, 7.2, 0, 7); q.fill(); q.strokeStyle = INK; q.lineWidth = 1.3; q.stroke(); q.strokeStyle = '#8C7B62'; q.lineWidth = 1.2; q.beginPath(); q.arc(11, 11, 4.3, 0, 7); q.stroke(); q.fillStyle = '#6E5F49'; q.beginPath(); q.arc(11, 11, 1.5, 0, 7); q.fill(); q.restore(); return; }   // 42p: a jammed log, seen from its end
    if (k == 'W') { q.fillStyle = col; rr(q, 1.6, 1.6, 18.8, 18.8, 3.2); q.fill(); q.fillStyle = '#A9B8AE'; q.beginPath(); q.arc(11, 11, 7.2, 0, 7); q.fill(); q.strokeStyle = INK; q.lineWidth = 1.3; q.stroke(); q.strokeStyle = '#5B7482'; q.lineWidth = 1.2; q.beginPath(); q.arc(11, 11, 4.3, 0, 7); q.stroke(); q.fillStyle = '#3F5360'; q.beginPath(); q.arc(11, 11, 1.5, 0, 7); q.fill();
      q.fillStyle = '#4F8A4A'; q.beginPath(); q.moveTo(4.2, 8.2); q.quadraticCurveTo(6, 3.6, 11, 3.8); q.quadraticCurveTo(15.6, 3.8, 17.6, 7.6); q.quadraticCurveTo(14.6, 8.6, 12.6, 6.6); q.quadraticCurveTo(10.4, 9, 8.2, 6.8); q.quadraticCurveTo(6.4, 8.8, 4.2, 8.2); q.closePath(); q.fill(); q.strokeStyle = INK; q.lineWidth = 1; q.stroke(); q.restore(); return; }   // 48h: a sunken log with moss on it (Deep Jam)
    q.fillStyle = sk == 'birch' ? mix(col, '#FBF7EE', .5) : sk == 'drift' ? mix(col, '#CFC8B8', .42) : sk == 'cedar' ? mix(col, '#B4573C', .3) : sk == 'iron' ? mix(col, '#3B302B', .42) : col; rr(q, 1.6, 1.6, 18.8, 18.8, 3.2); q.fill();
    q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(3.6, 3.2, 14.8, 2.4); q.fillStyle = 'rgba(0,0,0,.13)'; q.fillRect(1.6, 16.6, 18.8, 3.4);
    if (sk == 'birch') { q.fillStyle = col; q.fillRect(1.6, 17, 18.8, 3.2); q.fillStyle = 'rgba(43,42,38,.7)'; q.fillRect(4, 8, 6, 1.8); q.fillRect(12.5, 11.6, 5.5, 1.8); q.fillRect(6, 14, 3.4, 1.6); }
    else if (sk == 'moss') { q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(4, 11.4, 14, 1.8); q.fillRect(6, 15, 10, 1.6); q.fillStyle = '#4F8A4A'; q.beginPath(); q.moveTo(1.6, 1.6 + 3); q.lineTo(1.6, 7.4); q.quadraticCurveTo(4.5, 9.6, 7.2, 7.2); q.quadraticCurveTo(10.6, 9.8, 13.6, 7.2); q.quadraticCurveTo(17, 9.6, 20.4, 7.2); q.lineTo(20.4, 4.6); q.quadraticCurveTo(20.4, 1.6, 17.4, 1.6); q.lineTo(4.6, 1.6); q.quadraticCurveTo(1.6, 1.6, 1.6, 4.6); q.closePath(); q.fill(); q.fillStyle = '#7DB878'; q.fillRect(4.4, 3, 5, 1.6); q.fillRect(12.6, 3.4, 4, 1.5); }
    else if (sk == 'drift') { q.strokeStyle = 'rgba(43,42,38,.42)'; q.lineWidth = 1.3; q.lineCap = 'round'; q.beginPath(); q.moveTo(4, 9); q.quadraticCurveTo(8, 6.6, 11, 9); q.quadraticCurveTo(14, 11.4, 18, 9); q.moveTo(4, 14.6); q.quadraticCurveTo(7, 12.6, 10, 14.6); q.stroke(); q.fillStyle = 'rgba(43,42,38,.5)'; q.beginPath(); q.ellipse(14.6, 14.4, 2.3, 1.5, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.ellipse(14.6, 14.4, 1, .6, 0, 0, 7); q.fill(); }
    else if (sk == 'cedar') { q.save(); rr(q, 1.6, 1.6, 18.8, 18.8, 3.2); q.clip(); q.strokeStyle = 'rgba(43,42,38,.3)'; q.lineWidth = 1.5; q.lineCap = 'round'; q.beginPath(); for (let i = 0; i < 4; i++) { q.moveTo(-1 + i*6.5, 20); q.lineTo(5 + i*6.5, 8.4); } q.stroke(); q.restore(); q.fillStyle = '#F2C9A0'; q.fillRect(4.2, 6.6, 13.6, 1.5); }   // 44l
    else if (sk == 'iron') { q.fillStyle = 'rgba(43,42,38,.62)'; q.fillRect(1.6, 9.2, 18.8, 4.6); q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(1.6, 9.2, 18.8, 1); q.fillStyle = '#D9DCDF'; [5.2, 11, 16.8].forEach(x => { q.beginPath(); q.arc(x, 11.6, 1.25, 0, 7); q.fill(); }); }   // 46d: dark wood with an iron band and three rivets
    else if (sk == 'paint') { q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(10.5, 8.4, 8, 1.7); q.fillRect(11.5, 13, 6, 1.7); q.fillStyle = '#F4EBD2'; q.fillRect(4.4, 1.6, 4.2, 18.8); q.fillStyle = 'rgba(43,42,38,.55)'; q.fillRect(4.4, 1.6, .9, 18.8); q.fillRect(7.7, 1.6, .9, 18.8); q.fillStyle = '#F4EBD2'; q.beginPath(); q.arc(14.6, 5.6, 1.7, 0, 7); q.fill(); }   // 48h: a painted band and a dot, like marked river logs
    else if (sk == 'carve') { q.fillStyle = 'rgba(0,0,0,.13)'; q.fillRect(3.6, 17.2, 4, 1.4); q.fillRect(14.4, 6.6, 4, 1.4); q.lineJoin = 'round'; q.fillStyle = 'rgba(43,42,38,.58)'; q.beginPath(); q.moveTo(11, 4.4); q.lineTo(16.2, 13); q.lineTo(5.8, 13); q.closePath(); q.fill(); q.fillRect(9.8, 13, 2.4, 3.6); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 1.1; q.lineCap = 'round'; q.beginPath(); q.moveTo(11.6, 5.2); q.lineTo(16.6, 13.5); q.lineTo(12.6, 13.5); q.lineTo(12.6, 17); q.stroke(); }   // 50q: a small pine carved into every block
    else if (sk == 'gold') { q.strokeStyle = '#F6D45A'; q.lineWidth = 1.7; rr(q, 3.1, 3.1, 15.8, 15.8, 2.4); q.stroke(); q.fillStyle = '#FBF7EE'; starAt(q, 11, 11.3, 4.2); q.fill(); }
    else { q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(4, 8.4, 14, 1.8); q.fillRect(6, 13, 10, 1.8); }
    q.restore(); };
  // a round saw blade
  const sawAt = (q, x, y, R, a) => { q.save(); q.translate(x, y); q.rotate(a || 0); q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = Math.max(1.4, R*.14); q.fillStyle = '#C9CCD1'; q.beginPath(); for (let i = 0; i < 20; i++) { const an = i*Math.PI/10, r = i % 2 ? R*.76 : R; q.lineTo(Math.cos(an + (i % 2 ? 0 : .2))*r, Math.sin(an + (i % 2 ? 0 : .2))*r); } q.closePath(); q.fill(); q.stroke();
    q.fillStyle = '#EDEFF1'; q.beginPath(); q.arc(0, 0, R*.5, 0, 7); q.fill(); q.fillStyle = '#9A6A3A'; q.beginPath(); q.arc(0, 0, R*.22, 0, 7); q.fill(); q.stroke(); q.restore(); };
  const mini = (q, k, x, y, s, sk) => { const m = SH[k]; m.forEach((row, r) => row.forEach((v, cc) => { if (v) cellAt(q, x + cc*s, y + r*s, k, sk, s/22); })); };
  const box = (q, x, y, W, H, label) => { q.fillStyle = INK; rr(q, x - 2.5, y - 2.5, W + 5, H + 5, 11.5); q.fill(); q.fillStyle = '#FBF7EE'; rr(q, x, y, W, H, 9); q.fill(); if (label) { q.fillStyle = '#015640'; q.font = '700 11px ' + A.font; q.textAlign = 'left'; q.fillText(label, x + 9, y + 16); } };
  // 46d: a medal (two ribbon tails, a bronze, silver or gold disc with an inner ring and a small pine); m 0 is its empty dashed place
  const MC = [[], ['#C98A52', '#8E5A30'], ['#C9CCD1', '#868C95'], ['#E8C24A', '#A9831F']];
  const medalAt = (q, x, y, R, m) => { q.save(); q.translate(x, y); q.lineJoin = 'round'; q.lineWidth = Math.max(1.4, R*.16);
    if (!m) { q.strokeStyle = '#9A9482'; q.setLineDash([R*.36, R*.3]); q.beginPath(); q.arc(0, 0, R*.9, 0, 7); q.stroke(); q.setLineDash([]); q.restore(); return; }
    q.strokeStyle = INK; [[-1, '#C9584A'], [1, '#4F6F9A']].forEach(([sd, col]) => { q.fillStyle = col; q.beginPath(); q.moveTo(sd*R*.05, -R*.6); q.lineTo(sd*R*.55, -R*2.05); q.lineTo(sd*R*1.1, -R*2.05); q.lineTo(sd*R*.62, -R*.6); q.closePath(); q.fill(); q.stroke(); });
    q.fillStyle = MC[m][0]; q.beginPath(); q.arc(0, 0, R, 0, 7); q.fill(); q.stroke(); q.strokeStyle = MC[m][1]; q.lineWidth = Math.max(1, R*.11); q.beginPath(); q.arc(0, 0, R*.7, 0, 7); q.stroke();
    q.fillStyle = MC[m][1]; q.beginPath(); q.moveTo(0, -R*.5); q.lineTo(R*.36, R*.18); q.lineTo(-R*.36, R*.18); q.closePath(); q.fill(); q.fillRect(-R*.08, R*.18, R*.16, R*.24); q.restore(); };
  const medalLine = (e, m) => st == 'dead' && newMd ? 'New: the ' + MN[newMd].toLowerCase() + ' medal!' : m >= 3 ? 'You hold the gold medal in ' + e.n + '.' : 'Next: the ' + MN[m + 1].toLowerCase() + ' medal, ' + (e.lo ? 'a time of ' + fmtT(e.lim[m]) + ' or less' : fmtN(e.lim[m]) + ' points');
  const PX = 256, PW = 210;
  // ---- 42p (Games Polish, lap 2): the pause, and LOG JAM (a second game with its own records; it pays nothing and is never saved) ----
  // 44l (Games Polish, lap 3): three buttons in a row; own key repeat; a step up when turning on the ground; SAWMILL SPRINT (20 lines against the clock, own records, pays nothing, never saved); the Cedar timber; H, Tab and Enter on the card
  const NEED_S = 5, SN = 20, SB = {x:324, y:h - 118, w:144, h:36}, DAS = .17, ARR = .045; let rep = null, dbgRep = false, kbFoc = false, focId = '', bgS = null;
  const sOpen = () => rn('g') >= NEED_S, leftN = () => mode == 'j' ? jLeft() : Math.max(0, sn() - lines);
  const NEED_J = 3, JR = 6, MB = {x:168, y:h - 118, w:144, h:36}, PB = {x:PX + PW - 20, y:391, r:11};
  const jOpen = () => rn('g') >= NEED_J, waiting = () => mode == 'c' && st == 'ready' && resumed;
  const showMB = () => st != 'play' && !waiting() && !pausedF;
  const hb = () => showMB() ? {x:12, y:h - 118, w:144, h:36} : HB;
  const jLeft = () => grid.reduce((a, r) => a + (r.some(v => v == 'G' || v == 'W') ? 1 : 0), 0);
  const jamFill = gaps => { if (deep) { let lastD = []; for (let i = 0; i < DN; i++) { let a, b, n = 0; if (gaps) { a = gaps[i][0]; b = gaps[i][1]; } else do { a = Math.floor(Math.random()*CW); b = Math.floor(Math.random()*CW); } while ((Math.abs(a - b) < 2 || lastD.includes(a) || lastD.includes(b)) && n++ < 400); lastD = [a, b]; grid[CH - DN + i] = Array.from({length:CW}, (_, x) => x == a || x == b ? 0 : 'W'); } return; }   // 48h: two gaps in a row, at least two apart, never under a gap of the row above
    let last = -1; for (let i = 0; i < JR; i++) { let gp; if (gaps) gp = gaps[i]; else do { gp = Math.floor(Math.random()*CW); } while (gp == last); last = gp; grid[CH - JR + i] = Array.from({length:CW}, (_, x) => x == gp ? 0 : 'G'); } };
  const fmtT = t => { t = Math.max(0, Math.round(t)); const m = Math.floor(t/600), s = Math.floor(t/10) % 60; return m + ':' + (s < 10 ? '0' : '') + s + '.' + (t % 10); };
  const endD = won => { st = 'dead'; overT = .7; jWon = won; jNew = false; newSk = ''; newMd = 0; inc('dr');
    if (won) { const t = Math.max(1, Math.round(jT*10)), had = rn('dg'), e = SK.find(q => q.m == 4); jEnd = t; inc('dg'); if (!rn('db') || t < rn('db')) { REC.db = t; jNew = true; }   // the best time is the LOWEST: set here, never through up()
      A.sfx('win'); say(jNew ? 'BEST TIME' : 'DEEP JAM CLEARED', fmtT(t)); if (had < e.need && rn('dg') >= e.need) { REC.sk = e.k; skin = e.k; newSk = e.n; say('NEW LOOK', e.n); } }
    else A.sfx('over');
    saveRec(); if (!low()) shT = .3; };
  const endJ = won => { if (deep) return endD(won); const e3 = MD[1], m0 = medalOf(e3), p0 = mPts(); st = 'dead'; overT = .7; jWon = won; jNew = false; newSk = ''; newMd = 0; inc('jt');
    if (won) { const t = Math.max(1, Math.round(jT*10)), had = rn('jg'), e = SK.find(q => q.m); jEnd = t; inc('jg'); if (!rn('jb') || t < rn('jb')) { REC.jb = t; jNew = true; }   // the best time is the LOWEST: set here, never through up()
      if (had < e.need && rn('jg') >= e.need) { REC.sk = e.k; skin = e.k; newSk = e.n; } A.sfx('win'); say(jNew ? 'BEST TIME' : 'JAM CLEARED', fmtT(t)); gotMedal(e3, m0, p0); }
    else A.sfx('over');
    saveRec(); if (!low()) shT = .3; };
  const clearJ = full => { const b4 = jLeft(); full.forEach(r => { grid.splice(r,1); grid.unshift(Array(CW).fill(0)); }); const n = full.length, left = jLeft(); lines += n; flashes.push({rows:full.slice(), t:.38}); lockFx = null; fallSet(full);
    full.forEach(r => { for (let i = 0; i < 5; i++) spark(BX + (i*2 + 1)*S, BY + r*S + S/2, 2, '#BFE3EA'); }); if (n >= 2 && !low()) shT = Math.min(.3, .08*n);
    A.sfx(n >= 4 ? 'win' : 'point'); try { A.tone(520 + n*90, .08, 'triangle', .05); } catch(e) {}
    if (left < b4) pop(BX + CW*S/2, BY + full[0]*S, left ? left + (left == 1 ? ' jam row left' : ' jam rows left') : 'Jam cleared', '#BFE3EA');
    if (!left) endJ(true); };
  const endH = won => { st = 'dead'; overT = .7; jWon = won; jNew = false; newSk = ''; newMd = 0; inc('hr');   // 50q: a Long Haul has its own records and no medal
    if (won) { const t = Math.max(1, Math.round(jT*10)), had = rn('hg'), e = SK.find(q => q.m == 5); jEnd = t; inc('hg'); if (!rn('hb') || t < rn('hb')) { REC.hb = t; jNew = true; }   // the best time is the LOWEST: set here, never through up()
      A.sfx('win'); say(jNew ? 'BEST TIME' : 'LONG HAUL DONE', fmtT(t)); if (had < e.need && rn('hg') >= e.need) { REC.sk = e.k; skin = e.k; newSk = e.n; say('NEW LOOK', e.n); } }
    else A.sfx('over');
    saveRec(); if (!low()) shT = .3; };
  const endS = won => { if (haul) return endH(won); const e3 = MD[2], m0 = medalOf(e3), p0 = mPts(); st = 'dead'; overT = .7; jWon = won; jNew = false; newSk = ''; newMd = 0; inc('sr');
    if (won) { const t = Math.max(1, Math.round(jT*10)), had = rn('sg'), e = SK.find(q => q.m == 2); jEnd = t; inc('sg'); if (!rn('sb') || t < rn('sb')) { REC.sb = t; jNew = true; }   // the best time is the LOWEST: set here, never through up()
      if (had < e.need && rn('sg') >= e.need) { REC.sk = e.k; skin = e.k; newSk = e.n; } A.sfx('win'); say(jNew ? 'BEST TIME' : 'SPRINT DONE', fmtT(t)); gotMedal(e3, m0, p0); }
    else A.sfx('over');
    saveRec(); if (!low()) shT = .3; };
  const clearS = full => { full.forEach(r => { grid.splice(r,1); grid.unshift(Array(CW).fill(0)); }); const n = full.length, b4 = lines; lines += n; const left = Math.max(0, sn() - lines), stp = haul ? 10 : 5; flashes.push({rows:full.slice(), t:.38}); lockFx = null; fallSet(full);
    full.forEach(r => { for (let i = 0; i < 5; i++) spark(BX + (i*2 + 1)*S, BY + r*S + S/2, 2, '#F6E3A1'); }); if (n >= 2 && !low()) shT = Math.min(.3, .08*n);
    A.sfx(n >= 4 ? 'win' : 'point'); try { A.tone(520 + n*90, .08, 'triangle', .05); } catch(e) {}
    pop(BX + CW*S/2, BY + full[0]*S, left ? left + (left == 1 ? ' line left' : ' lines left') : haul ? 'Long Haul done' : 'Sprint done', '#F6E3A1');
    if (left && Math.floor(lines/stp) > Math.floor(b4/stp)) say(lines + ' OF ' + sn(), left + ' to go');
    if (!left) endS(true); };
  // the pause: Enter, the round button, or leaving the window. In Timber Stack a paused game is the saved game; in Log Jam the board is hidden.
  const pause = () => { if (st != 'play' || quizzing) return false; st = 'ready'; rep = null; pausedF = true; sureT = 0; if (mode == 'c') resumed = true; overT = .35; pd = null; return true; };
  const swap = m => { if (st == 'play' || helpOpen || quizzing || overT > 0 || pausedF || waiting()) return false; if ((m != 'c' && m != 'j' && m != 's') || m == mode) return false; if (m == 'j' && !jOpen()) return false; if (m == 's' && !sOpen()) return false; mode = m; reset(); st = 'ready'; return true; };
  const mbPress = () => { if (mode != 'j' && !jOpen()) return openHelp(1); swap(mode == 'j' ? 'c' : 'j'); };
  const sbPress = () => { if (mode != 's' && !sOpen()) return openHelp(2); swap(mode == 's' ? 'c' : 's'); };   // 44l
  const onBlur = () => { pause(); }, onVis = () => { if (document.hidden) pause(); };
  window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  const lockAt = (q, x, y) => { q.strokeStyle = INK; q.lineWidth = 2.2; q.beginPath(); q.arc(x, y - 3, 4, Math.PI, 0); q.stroke(); q.fillStyle = '#E2B84A'; q.lineWidth = 1.8; rr(q, x - 6, y - 3, 12, 9.5, 2); q.fill(); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(x, y + 1.6, 1.4, 0, 7); q.fill(); };
  const pauseAt = (q, x, y, r) => { q.fillStyle = '#F6E3A1'; q.strokeStyle = INK; q.lineWidth = 2.4; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.stroke(); q.fillStyle = INK; rr(q, x - r*.42, y - r*.45, r*.28, r*.9, 1); q.fill(); rr(q, x + r*.14, y - r*.45, r*.28, r*.9, 1); q.fill(); };
  // the still parts are drawn once: dusk backdrop with pines, the wooden frame of the board, the paper panels
  const paint = (j, tr) => { const SP = j == 2, DJ = j == 3, TS = [null, ['#5E5570', '#2E3044', '#3A3A52', '#302E40', '#2B293A'], ['#27364F', '#141C2C', '#1C2A3A', '#1E2838', '#1A2332'], ['#1F4A4A', '#141C2C', '#16303A', '#1B3034', '#182B2F']][tr || 0], bg = document.createElement('canvas'); { const dpr = window.devicePixelRatio || 1; bg.width = w*dpr; bg.height = h*dpr; const q = bg.getContext('2d'); q.scale(dpr, dpr);
    const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, TS ? TS[0] : SP ? '#8A6549' : DJ ? '#2F5568' : j ? '#3F6672' : '#3D6455'); gr.addColorStop(1, TS ? TS[1] : SP ? '#45302A' : DJ ? '#142B38' : j ? '#22404B' : '#27443A'); q.fillStyle = gr; q.fillRect(0, 0, w, h);
    q.fillStyle = TS ? TS[2] : SP ? '#5E4234' : DJ ? '#1F3D4C' : j ? '#2C4D57' : '#2F5043'; for (let i = 0; i < 9; i++) { const x = 6 + i*60, hh = 120 + (i*47) % 70, wd = hh*.3; q.beginPath(); q.moveTo(x, h - hh); q.lineTo(x + wd, h); q.lineTo(x - wd, h); q.closePath(); q.fill(); }
    q.fillStyle = INK; rr(q, BX - 9, BY - 9, CW*S + 18, CH*S + 18, 9); q.fill(); q.fillStyle = '#9A6A3A'; rr(q, BX - 6.5, BY - 6.5, CW*S + 13, CH*S + 13, 7); q.fill();
    q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(BX - 4, BY - 5.5, CW*S + 8, 1.6); q.fillStyle = INK; q.fillRect(BX - 2, BY - 2, CW*S + 4, CH*S + 4);
    for (let x = 0; x < CW; x++) { q.fillStyle = TS ? (x % 2 ? TS[3] : TS[4]) : SP ? (x % 2 ? '#3B2F2A' : '#352A26') : DJ ? (x % 2 ? '#1E3642' : '#1A303B') : j ? (x % 2 ? '#284550' : '#243F49') : (x % 2 ? '#2A3A33' : '#26352F'); q.fillRect(BX + x*S, BY, S, CH*S); }
    if (SP) { for (let r = 1; r < 4; r++) { const y = BY + CH*S - r*5*S; q.fillStyle = 'rgba(246,227,161,.2)'; for (let x = 0; x < CW*S; x += 12) q.fillRect(BX + x + 2, y - 1, 7, 2); q.fillStyle = 'rgba(246,227,161,.34)'; q.font = '700 10px ' + A.font; q.textAlign = 'right'; q.fillText(String(r*5), BX + CW*S - 4, y - 5); } }   // 44l: a measure on the sprint board, every five rows
    if (DJ) { q.lineJoin = 'round'; q.lineCap = 'round'; [[22, 52, -3], [48, 60, 2], [70, 46, -1], [150, 56, 3], [176, 48, -2]].forEach(([dx, hh, ln]) => { const x = PX + dx, y1 = 372, y0 = y1 - hh; q.strokeStyle = INK; q.lineWidth = 4.4; q.beginPath(); q.moveTo(x, y1); q.quadraticCurveTo(x + ln, y1 - hh/2, x + ln, y0); q.stroke(); q.strokeStyle = '#6FA65A'; q.lineWidth = 2; q.stroke(); q.fillStyle = '#8A5A3A'; q.strokeStyle = INK; q.lineWidth = 1.6; rr(q, x + ln - 3.6, y0 + 4, 7.2, 17, 3.6); q.fill(); q.stroke(); });
      q.strokeStyle = 'rgba(191,227,234,.4)'; q.lineWidth = 1.8; [[96, 352], [112, 364], [200, 362]].forEach(([dx, y]) => { q.beginPath(); q.moveTo(PX + dx, y); q.quadraticCurveTo(PX + dx + 6, y - 4, PX + dx + 12, y); q.quadraticCurveTo(PX + dx + 18, y + 4, PX + dx + 24, y); q.stroke(); }); }   // 48h: cattails by the deep river
    if (j == 1 || DJ) { q.strokeStyle = 'rgba(191,227,234,.13)'; q.lineWidth = 1.6; q.lineCap = 'round'; for (let r = 0; r < 14; r++) for (let x = 0; x < 3; x++) { const wx = BX + 14 + x*74 + (r % 2)*30, wy = BY + 26 + r*31; q.beginPath(); q.moveTo(wx, wy); q.quadraticCurveTo(wx + 7, wy - 5, wx + 14, wy); q.quadraticCurveTo(wx + 21, wy + 5, wx + 28, wy); q.stroke(); } }
    // 46d: the sky behind Timber Stack changes with the level: late dusk from level 3, night with stars and a moon from 5, northern lights from 7 (looks only)
    if (tr == 3) { [['rgba(125,200,150,.10)', 70, 26], ['rgba(125,190,200,.08)', 150, 34], ['rgba(150,200,125,.07)', 250, 22]].forEach(([col, y0, th]) => { q.fillStyle = col; q.beginPath(); q.moveTo(BX, BY + y0); for (let x = 0; x <= CW*S; x += 11) q.lineTo(BX + x, BY + y0 + Math.sin(x/34 + y0)*12); for (let x = CW*S; x >= 0; x -= 11) q.lineTo(BX + x, BY + y0 + th + Math.sin(x/41 + y0)*10); q.closePath(); q.fill(); }); }
    if (tr >= 2) { q.fillStyle = 'rgba(251,247,238,.3)'; for (let i = 0; i < 30; i++) { q.beginPath(); q.arc(BX + 6 + (i*53) % (CW*S - 12), BY + 8 + (i*97) % (CH*S - 16), i % 4 ? .8 : 1.3, 0, 7); q.fill(); } q.fillStyle = 'rgba(251,247,238,.55)'; for (let i = 0; i < 9; i++) { q.beginPath(); q.arc(PX + 8 + (i*47) % 150, 318 + (i*29) % 50, i % 3 ? .9 : 1.4, 0, 7); q.fill(); }
      q.fillStyle = '#F1E9C9'; q.strokeStyle = INK; q.lineWidth = 2.2; q.beginPath(); q.arc(PX + PW - 30, 341, 13, 0, 7); q.fill(); q.stroke(); q.fillStyle = 'rgba(43,42,38,.14)'; q.beginPath(); q.arc(PX + PW - 34, 337, 3, 0, 7); q.arc(PX + PW - 25, 345, 2.2, 0, 7); q.fill(); }
    q.fillStyle = 'rgba(255,255,255,.035)'; for (let r = 1; r < CH; r++) q.fillRect(BX, BY + r*S - .5, CW*S, 1);
    box(q, PX, 14, 100, 178, 'NEXT'); box(q, PX + 110, 14, 100, 84, TOUCH ? 'HOLD' : 'HOLD (C)'); box(q, PX + 110, 108, 100, 84, SP ? 'LINES LEFT' : j ? 'JAM ROWS' : TOUCH ? 'SAWS' : 'SAWS (X)'); box(q, PX, 202, PW, 104, ''); box(q, PX, 376, PW, 90, '');
    q.fillStyle = '#015640'; q.font = '600 11.5px ' + A.font; q.textAlign = 'left';
    (TOUCH ? ['Swipe left or right: move', 'Tap the board or swipe up: turn', 'Swipe down: lower', j ? 'Buttons below: drop, hold' : 'Buttons below: drop, hold, saw', 'Round button: pause'] : ['Arrows or A / D: move', 'Up or W: turn, Z: turn back', 'Down or S: lower, Space: drop', j ? 'C or Shift: hold' : 'C or Shift: hold, X: saw', 'Enter or the round button: pause']).forEach((s, i) => q.fillText(s, PX + 10, 392 + i*17, i < 2 ? PW - 50 : PW - 18)); } return bg; };
  const bg = paint(0);
  const overlay = (big, list, col, al) => { g.fillStyle = 'rgba(1,62,48,' + (al || .84) + ')'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = col || '#D5F367'; g.font = '700 34px ' + A.font; const y0 = h/2 - 70 - list.length*11; A.FT(g, big, w/2, y0);
    const mlPill = ml => { const mw = Math.min(w - 24, g.measureText(ml).width + 28); mlB = {x:w/2 - mw/2, y:h - 73, w:mw, h:25}; g.fillStyle = '#F6E3A1'; rr(g, mlB.x - 1.5, mlB.y - 1.5, mw + 3, 28, 14); g.fill(); g.fillStyle = 'rgba(1,48,38,1)'; rr(g, mlB.x, mlB.y, mw, 25, 12.5); g.fill(); g.fillStyle = '#F6E3A1'; A.FT(g, ml, w/2, h - 56, w - 36); };   // 50q: the line is a button (it opens the page it talks about), so it has a pale edge
    if (hOn()) { g.font = '600 13.5px ' + A.font; const pe = SK.find(q => q.m == 5); mlPill(has(pe) ? 'Long Hauls finished: ' + A.fmt(rn('hg')) + ', best time ' + fmtT(rn('hb')) : 'Finish ' + pe.need + ' Long Hauls for the Carved timber. You have ' + rn('hg') + '.'); } else
    if (mode == 'j' && deep) { g.font = '600 13.5px ' + A.font; const pe = SK.find(q => q.m == 4); mlPill(has(pe) ? 'Deep Jams cleared: ' + A.fmt(rn('dg')) + ', best time ' + fmtT(rn('db')) : 'Clear ' + pe.need + ' Deep Jams for the Painted timber. You have ' + rn('dg') + '.'); } else
    { const e = MD[mode == 'j' ? 1 : mode == 's' ? 2 : 0], m = medalOf(e); medalAt(g, w/2, y0 - 50, 14, m); g.font = '600 13.5px ' + A.font; mlPill(medalLine(e, m)); }   // 46d
    g.fillStyle = '#fff'; g.font = '500 15px ' + A.font; list.forEach((s, i) => A.FT(g, s, w/2, y0 + 34 + i*23, w - 24));
    const hx = hb(); g.fillStyle = INK; rr(g, hx.x - 2.5, hx.y - 2.5, hx.w + 5, hx.h + 5, 20); g.fill(); g.fillStyle = '#FBF7EE'; rr(g, hx.x, hx.y, hx.w, hx.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, TOUCH ? 'How to play' : 'How to play (H)', hx.x + hx.w/2, hx.y + 23);
    const pill = (b, t, on, open) => { g.fillStyle = INK; rr(g, b.x - 2.5, b.y - 2.5, b.w + 5, b.h + 5, 18.5); g.fill(); g.fillStyle = on ? '#F6D45A' : open ? '#FBF7EE' : '#E4DFCC'; rr(g, b.x, b.y, b.w, b.h, 16); g.fill(); g.fillStyle = '#015640'; g.font = '700 14px ' + A.font; A.FT(g, t, b.x + b.w/2 + (open ? 0 : 10), b.y + 21, b.w - 16); if (!open) lockAt(g, b.x + 26, b.y + 16); };
    if (dpOn()) { pill(DP, 'Six rows', !deep, true); pill(DQ, TOUCH || !dOpen() ? 'Deep Jam' : 'Deep Jam (J)', deep, dOpen()); }
    if (lpOn()) { pill(DP, 'Twenty lines', !haul, true); pill(DQ, TOUCH || !lOpen() ? 'Long Haul' : 'Long Haul (L)', haul, lOpen()); }   // 50q
    if (gbOn()) pill(GB, sureT > 0 ? (TOUCH ? 'Tap again to give up' : 'Press again to give up') : TOUCH ? 'Give up' : 'Give up (G)', sureT > 0, true);
    if (showMB()) { const open = mode == 'j' || jOpen(); g.fillStyle = INK; rr(g, MB.x - 2.5, MB.y - 2.5, MB.w + 5, MB.h + 5, 20); g.fill(); g.fillStyle = open ? '#F6E3A1' : '#E4DFCC'; rr(g, MB.x, MB.y, MB.w, MB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, mode == 'j' ? 'Timber Stack' : 'Log Jam', MB.x + MB.w/2 + (open ? 0 : 10), MB.y + 23); if (!open) lockAt(g, MB.x + 30, MB.y + 18);
      const op2 = mode == 's' || sOpen(); g.fillStyle = INK; rr(g, SB.x - 2.5, SB.y - 2.5, SB.w + 5, SB.h + 5, 20); g.fill(); g.fillStyle = op2 ? '#F6E3A1' : '#E4DFCC'; rr(g, SB.x, SB.y, SB.w, SB.h, 18); g.fill(); g.fillStyle = '#015640'; g.font = '700 15px ' + A.font; A.FT(g, mode == 's' ? 'Timber Stack' : 'Sprint', SB.x + SB.w/2 + (op2 ? 0 : 10), SB.y + 23); if (!op2) lockAt(g, SB.x + 30, SB.y + 18); } };
  const draw = () => { g.save(); if (shT > 0 && !low()) g.translate((Math.random() - .5)*6*shT/.3, (Math.random() - .5)*6*shT/.3);
    g.drawImage(mode == 'j' && deep ? (bgD || (bgD = paint(3))) : mode == 'j' ? (bgJ || (bgJ = paint(1))) : mode == 's' ? (bgS || (bgS = paint(2))) : tierOf() ? (bgT[tierOf()] || (bgT[tierOf()] = paint(0, tierOf()))) : bg, 0, 0, w, h);
    // the stack, the outline where the piece will land, the piece
    { const fk = fallFx ? Math.min(1, fallFx.t/.15) : 0; for (let r=0;r<CH;r++) { const dy = fk ? fallFx.sh[r]*S*fk*fk : 0; for (let cc=0;cc<CW;cc++) if (grid[r][cc]) cellAt(g, BX+cc*S, BY+r*S - dy, grid[r][cc], skin); } }
    if (st == 'dead') { g.fillStyle = 'rgba(38,53,47,.45)'; g.fillRect(BX, BY, CW*S, CH*S); }
    if (trail && trail.t > 0) { g.globalAlpha = trail.t/.2*.35; g.fillStyle = '#FBF7EE'; trail.cols.forEach(q => { const ya = BY + Math.max(0, q[1])*S, yb = BY + q[2]*S; if (yb > ya) g.fillRect(BX + q[0]*S + 3, ya, S - 6, yb - ya); }); g.globalAlpha = 1; }
    if (cur && st!='dead') { let gy = cur.y; while (fits(cur.m,cur.x,gy+1)) gy++;
      g.strokeStyle = mix(COL[cur.k], '#FBF7EE', .45); g.lineWidth = 2; g.setLineDash([4, 3]); cur.m.forEach((row,r)=>row.forEach((v,cc)=>{ if (v && gy+r>=0 && gy != cur.y) { rr(g, BX+(cur.x+cc)*S+2.5, BY+(gy+r)*S+2.5, S-5, S-5, 3); g.stroke(); } })); g.setLineDash([]);
      cur.m.forEach((row,r)=>row.forEach((v,cc)=>{ if (v && cur.y+r>=0) cellAt(g, BX+(cur.x+cc)*S, BY+(cur.y+r)*S, cur.k, skin); })); }
    if (lockFx && lockFx.t > 0) { g.globalAlpha = lockFx.t/.16*.5; g.fillStyle = '#FBF7EE'; lockFx.cells.forEach(q => { rr(g, BX + q[0]*S + 1.5, BY + q[1]*S + 1.5, S - 3, S - 3, 3); g.fill(); }); g.globalAlpha = 1; }
    flashes.forEach(f => { g.globalAlpha = Math.max(0, f.t/.38)*.8; g.fillStyle = '#FBF7EE'; f.rows.forEach(r => g.fillRect(BX, BY + r*S + 2, CW*S, S - 4)); }); g.globalAlpha = 1;
    if (sawFx > 0 && !low()) { const k = 1 - sawFx/.42; sawAt(g, BX - 10 + k*(CW*S + 20), BY + CH*S - 6, 15, k*14); }
    // the stack is close to the top: the top edge of the board blinks (looks only)
    if (st == 'play' && grid[3].some(v => v)) { g.globalAlpha = .35 + .3*Math.sin(tm*8); g.fillStyle = '#D9624F'; g.fillRect(BX, BY, CW*S, 4); g.globalAlpha = 1; }
    parts.forEach(p => { g.globalAlpha = Math.max(0, Math.min(1, p.t*3)); g.fillStyle = INK; g.beginPath(); g.arc(p.x, p.y, p.r + 1.1, 0, 7); g.fill(); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.textAlign = 'center'; pops.forEach(q => { g.globalAlpha = Math.min(1, q.t*2.5); g.font = '700 16px ' + A.font; g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; g.fillText(q.txt, q.x, q.y); }); g.globalAlpha = 1;
    // the panel: next three, hold, saws, numbers, banner
    next.slice(0,3).forEach((k,i)=>mini(g, k, PX + 50 - SH[k][0].length*8, 30 + i*50 + (SH[k].length == 1 ? 8 : 0), 16, skin));
    if (hold) { g.globalAlpha = canHold ? 1 : .4; mini(g, hold, PX + 160 - SH[hold][0].length*8, 44 + (SH[hold].length == 1 ? 8 : 0), 16, skin); g.globalAlpha = 1; }
    if (mode != 'c') { g.textAlign = 'center'; g.fillStyle = '#015640'; g.font = '700 34px ' + A.font; g.fillText(String(leftN()), PX + 160, 168); }
    else if (saws <= 0) { g.globalAlpha = .28; sawAt(g, PX + 160, 154, 15, 0); g.globalAlpha = 1; } else if (saws <= 3) for (let i = 0; i < saws; i++) sawAt(g, PX + 160 + (i - (saws - 1)/2)*29, 154, 12.5, tm*.6);
    else { sawAt(g, PX + 138, 154, 13, tm*.6); g.textAlign = 'left'; g.fillStyle = '#015640'; g.font = '700 17px ' + A.font; g.fillText('x ' + saws, PX + 158, 160); }
    if (mode != 'c') { const jl = leftN(), JR = mode == 'j' ? jr() : sn(), bk = bestK(); if (!(mode == 'j' && deep) && !hOn() && (st == 'play' || pausedF)) medalAt(g, PX + 50, 217, 5, pace()); g.textAlign = 'left'; g.fillStyle = '#5E7A6E'; g.font = '700 10.5px ' + A.font; g.fillText('TIME', PX + 10, 219); g.fillText('LINES', PX + 10, 262); g.fillText(mode == 'j' ? 'JAM ROWS LEFT' : 'LINES LEFT', PX + 76, 262);
      g.fillStyle = '#015640'; g.font = '700 22px ' + A.font; g.fillText(fmtT(st == 'dead' && jWon ? jEnd : jT*10), PX + 10, 242, 118); g.font = '700 17px ' + A.font; g.fillText(String(lines), PX + 10, 282); g.fillText(jl + ' of ' + JR, PX + 76, 282);
      g.fillStyle = INK; rr(g, PX + 9, 290, PW - 18, 9, 4.5); g.fill(); g.fillStyle = '#EDE9D8'; rr(g, PX + 10.5, 291.5, PW - 21, 6, 3); g.fill(); if (jl < JR) { g.fillStyle = mode == 'j' ? '#6FB3C2' : '#E0A85A'; rr(g, PX + 10.5, 291.5, (PW - 21)*(JR - jl)/JR, 6, 3); g.fill(); }
      { const gf = ghost(); if (gf >= 0 && st == 'play') { const gx = PX + 10.5 + (PW - 21)*gf; g.lineJoin = 'round'; g.fillStyle = INK; g.fillRect(gx - 1.2, 289, 2.4, 11); g.beginPath(); g.moveTo(gx, 292.5); g.lineTo(gx - 5.5, 284); g.lineTo(gx + 5.5, 284); g.closePath(); g.fill(); g.fillStyle = '#F6D45A'; g.beginPath(); g.moveTo(gx, 289.6); g.lineTo(gx - 3, 285.6); g.lineTo(gx + 3, 285.6); g.closePath(); g.fill(); } }   // 50q: your best time, running along the bar
      if (rn(bk) > 0) { g.textAlign = 'right'; g.fillStyle = '#5E7A6E'; g.font = '700 10.5px ' + A.font; g.fillText('BEST', PX + PW - 10, 219); g.fillStyle = '#015640'; g.font = '700 14px ' + A.font; g.fillText(fmtT(rn(bk)), PX + PW - 10, 238, 70); } } else {
    g.textAlign = 'left'; g.fillStyle = '#5E7A6E'; g.font = '700 10.5px ' + A.font; g.fillText('SCORE', PX + 10, 219); g.fillText('LINES', PX + 10, 262); g.fillText('LEVEL', PX + 76, 262); g.fillText('NEXT LEVEL', PX + 132, 262);
    g.fillStyle = '#015640'; g.font = '700 22px ' + A.font; g.fillText(String(A.fmt(score)), PX + 10, 242, 118); g.font = '700 17px ' + A.font; g.fillText(String(lines), PX + 10, 282); g.fillText(String(level), PX + 76, 282);
    const left = 10 - lines % 10; g.font = '700 12.5px ' + A.font; g.fillText(left + (left == 1 ? ' line' : ' lines'), PX + 132, 280);
    g.fillStyle = INK; rr(g, PX + 9, 290, PW - 18, 9, 4.5); g.fill(); g.fillStyle = '#EDE9D8'; rr(g, PX + 10.5, 291.5, PW - 21, 6, 3); g.fill(); if (lines % 10) { g.fillStyle = '#8FBF5A'; rr(g, PX + 10.5, 291.5, (PW - 21)*(lines % 10)/10, 6, 3); g.fill(); }
    if (rn('bs') > 0) { g.textAlign = 'right'; g.fillStyle = '#5E7A6E'; g.font = '700 10.5px ' + A.font; g.fillText('BEST', PX + PW - 10, 219); g.fillStyle = '#015640'; g.font = '700 14px ' + A.font; g.fillText(String(A.fmt(Math.max(rn('bs'), A.immortal ? 0 : score))), PX + PW - 10, 238, 70); } }
    if (st == 'play') pauseAt(g, PB.x, PB.y, PB.r);
    if (st == 'play' && readyT > 0) { g.fillStyle = INK; rr(g, BX + CW*S/2 - 58, BY + 150, 116, 40, 20); g.fill(); g.fillStyle = '#F6E3A1'; rr(g, BX + CW*S/2 - 55.5, BY + 152.5, 111, 35, 17.5); g.fill(); g.textAlign = 'center'; g.fillStyle = INK; g.font = '700 18px ' + A.font; g.fillText('READY', BX + CW*S/2, BY + 176); }
    if (ban) { const a = Math.min(1, ban.t*3, (ban.d - ban.t)*5); g.globalAlpha = Math.max(0, a); g.fillStyle = INK; rr(g, PX - 2.5, 316 - 2.5, PW + 5, 55, 14); g.fill(); g.fillStyle = '#F6D45A'; rr(g, PX, 316, PW, 50, 11.5); g.fill(); g.textAlign = 'center'; g.fillStyle = INK; g.font = '700 17px ' + A.font; g.fillText(ban.txt, PX + PW/2, ban.sub ? 337 : 347, PW - 16); if (ban.sub) { g.font = '600 11px ' + A.font; g.fillText(ban.sub, PX + PW/2, 355, PW - 14); } g.globalAlpha = 1; }
    g.restore();
    const again = TOUCH ? 'Tap for another jam' : 'Space or a click for another jam';
    const again2 = hOn() ? (TOUCH ? 'Tap for another Long Haul' : 'Space or a click for another Long Haul') : TOUCH ? 'Tap for another sprint' : 'Space or a click for another sprint';
    if (mode == 's') { if (st == 'ready') overlay(pausedF ? 'PAUSED' : haul ? 'LONG HAUL' : 'SAWMILL SPRINT', pausedF ? ['Time ' + fmtT(jT*10) + ', lines left: ' + leftN(), 'The board is hidden while you rest.', TOUCH ? 'Tap to go on' : 'Space or a click to go on'] : ['Clear ' + sn() + ' lines as fast as you can.', haul ? 'Twice as long as a sprint: keep the stack low.' : 'The timber always falls at the same speed.', 'No points, no saws, no ember blocks.', TOUCH ? 'Tap to start' : 'Space or a click to start'], '#F6E3A1', pausedF ? 1 : .84);
      if (st == 'dead' && overT <= 0) { if (left) overlay(haul ? 'LONG HAUL LEFT' : 'SPRINT LEFT', [haul ? 'You gave this Long Haul up. It is not counted.' : 'You gave this sprint up. It is not counted.', again2], '#F6E3A1'); else if (jWon) overlay(jNew ? 'BEST TIME' : haul ? 'LONG HAUL DONE' : 'SPRINT DONE', ['Time ' + fmtT(jEnd) + ', best ' + fmtT(rn(bestK())), haul ? 'Long Hauls finished: ' + A.fmt(rn('hg')) : 'Sprints finished: ' + A.fmt(rn('sg'))].concat(newSk ? ['New look: ' + newSk] : [], [again2]), '#F6D45A'); else overlay('STACKED OUT', ['The timber reached the top.', 'Lines left: ' + leftN() + (rn(bestK()) ? ', best time ' + fmtT(rn(bestK())) : ''), again2], '#F6E3A1'); } } else
    if (mode == 'j') { if (st == 'ready') overlay(pausedF ? 'PAUSED' : deep ? 'DEEP JAM' : 'LOG JAM', pausedF ? ['Time ' + fmtT(jT*10) + ', jam rows left: ' + jLeft(), 'The board is hidden while you rest.', TOUCH ? 'Tap to go on' : 'Space or a click to go on'] : deep ? ['Eight rows of sunken logs, two gaps in each.', 'Fill both gaps in a row to float it away.', 'Clear all eight as fast as you can.', 'No points, no saws, no ember blocks.', TOUCH ? 'Tap to start' : 'Space or a click to start'] : ['Six rows of logs are jammed in the river.', 'Fill the gap in a row to float it away.', 'Clear all six as fast as you can.', 'No points, no saws, no ember blocks.', TOUCH ? 'Tap to start' : 'Space or a click to start'], '#BFE3EA', pausedF ? 1 : .84);
      if (st == 'dead' && overT <= 0) { if (left) overlay(deep ? 'DEEP JAM LEFT' : 'JAM LEFT', ['You gave this round up. It is not counted.', again], '#BFE3EA'); else if (jWon) overlay(jNew ? 'BEST TIME' : deep ? 'DEEP JAM CLEARED' : 'JAM CLEARED', ['Time ' + fmtT(jEnd) + ', best ' + fmtT(rn(deep ? 'db' : 'jb')), (deep ? 'Deep Jams cleared: ' + A.fmt(rn('dg')) : 'Jams cleared: ' + A.fmt(rn('jg'))) + ', lines this time: ' + lines].concat(newSk ? ['New look: ' + newSk] : [], [again]), '#F6D45A'); else overlay('JAMMED', ['The timber reached the top.', 'Jam rows left: ' + jLeft() + (rn(deep ? 'db' : 'jb') ? ', best time ' + fmtT(rn(deep ? 'db' : 'jb')) : ''), again], '#BFE3EA'); } } else {
    if (st=='ready') overlay(resumed ? 'PAUSED' : 'TIMBER STACK', resumed ? ['Lines ' + lines + ', level ' + level + ', score ' + A.fmt(score), TOUCH ? 'Tap to keep stacking' : 'Space or a click to keep stacking'] : ['Fit the falling timber together.', 'A full row is cleared and pays points.', 'Every 10 lines: faster, and one more saw.', TOUCH ? 'Tap to start' : 'Space or a click to start']);
    if (st=='dead' && overT <= 0) overlay('STACKED OUT', ['Score ' + A.fmt(score) + ', best ' + A.fmt(Math.max(rn('bs'), score)), 'Lines ' + lines + ', level ' + level + ', most lines ever ' + A.fmt(Math.max(rn('bl'), lines)), 'Four at once: ' + rf + ', blocks burned: ' + re + ', saws used: ' + rs].concat(newSk ? ['New look: ' + newSk] : [], [TOUCH ? 'Tap to stack again' : 'Space or a click to stack again']), '#F6D45A'); }
    g.strokeStyle = INK; g.lineWidth = 4; rr(g, 2, 2, w - 4, h - 4, 11); g.stroke(); };
  const fx = dt => { tm += dt; overT = Math.max(0, overT - dt); sureT = Math.max(0, sureT - dt); shT = Math.max(0, shT - dt); sawFx = Math.max(0, sawFx - dt); if (trail) { trail.t -= dt; if (trail.t <= 0) trail = null; } if (lockFx) { lockFx.t -= dt; if (lockFx.t <= 0) lockFx = null; } if (fallFx) { fallFx.t -= dt; if (fallFx.t <= 0) fallFx = null; }
    flashes.forEach(f => { f.t -= dt; }); flashes = flashes.filter(f => f.t > 0); pops.forEach(q => { q.t -= dt; q.y -= 26*dt; }); pops = pops.filter(q => q.t > 0);
    parts.forEach(p => { p.t -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 620*dt; }); parts = parts.filter(p => p.t > 0);
    if (ban) { ban.t -= dt; if (ban.t <= 0) ban = null; } if (!ban && banQ.length) { const b = banQ.shift(); ban = {txt:b.txt, sub:b.sub, t:banQ.length ? 1.1 : 1.7, d:banQ.length ? 1.1 : 1.7}; } };

  // ---- the How to play card ----
  const closeHelp = () => { if (!helpOpen) return; helpOpen = false; kbFoc = false; if (helpEl) { helpEl.remove(); helpEl = null; } };
  const openHelp = pg => { if (helpOpen || st == 'play' || quizzing) return; helpOpen = true; helpPage = pg == null ? (mode == 'j' ? 1 : mode == 's' ? 2 : 0) : pg == 3 ? 3 : pg == 2 ? 2 : pg ? 1 : 0; const mk = (tag, css, txt) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
    const pic = (W, H, fn, css) => { const cv = document.createElement('canvas'); cv.width = W*2; cv.height = H*2; cv.style.cssText = 'width:'+W+'px;height:'+H+'px;' + (css || 'display:block;margin:0 auto'); const q = cv.getContext('2d'); q.scale(2, 2); fn(q); return cv; };
    helpEl = mk('div', 'position:absolute;inset:0;background:rgba(1,62,48,.6);z-index:30;display:flex;align-items:center;justify-content:center;border-radius:12px'); helpEl.dataset.gp = 'ts-card';
    if (pressing) { const el = helpEl; let done = false; el.style.pointerEvents = 'none'; const free = () => { if (done) return; done = true; window.removeEventListener('pointerup', free, true); window.removeEventListener('pointercancel', free, true); setTimeout(() => { el.style.pointerEvents = ''; }, 80); }; window.addEventListener('pointerup', free, true); window.addEventListener('pointercancel', free, true); setTimeout(free, 700); }   // 50q: the finger that opened the card cannot also close it (its click lands beside the card)
    const card = mk('div', 'background:#FBF7EE;border:3px solid '+INK+';border-radius:16px;padding:6px 13px;width:462px;max-height:472px;overflow-y:auto;color:#015640;box-sizing:border-box;text-align:left;font-family:'+A.font);
    card.onclick = e => e.stopPropagation(); card.onpointerdown = e => { e.stopPropagation(); kbFoc = false; const a = document.activeElement; if (a && a.dataset && a.dataset.live) a.style.outline = 'none'; }; helpEl.onclick = closeHelp;
    // 44l: the buttons of the card can be reached with Tab (a ring shows where the keyboard is); a redraw keeps the place
    const liv = (el, id) => { el.dataset.live = '1'; el.dataset.fid = id; el.style.outline = 'none'; el.addEventListener('focus', () => { if (kbFoc) { focId = id; el.style.outline = '3px solid #D9624F'; el.style.outlineOffset = '1px'; } }); el.addEventListener('blur', () => { el.style.outline = 'none'; }); return el; };
    const reopen = (pg, fn) => { const k = kbFoc, f = focId; closeHelp(); if (fn) fn(); else openHelp(pg); if (k && helpEl) { kbFoc = true; const b = helpEl.querySelector('[data-fid="' + f + '"]'); if (b) b.focus(); } };
    const line = (hd, txt, icon) => { const d = mk('div', 'font-size:12.5px;line-height:1.22;margin:0 0 2px'); if (icon) d.appendChild(icon); d.append(mk('b', '', hd + ' '), document.createTextNode(txt)); card.appendChild(d); };
    const head = s => card.appendChild(mk('div', 'font-size:12.5px;font-weight:700;margin:4px 0 2px', s));
    const ic = 'display:inline-block;vertical-align:-4px;margin-right:4px';
    const okBtn = () => { const ok = mk('button', 'display:block;margin:5px auto 0;border:none;border-radius:999px;padding:5px 26px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#015640;color:#fff', 'Got it'); ok.dataset.gp = 'ts-ok'; liv(ok, 'ok'); ok.onclick = closeHelp; card.appendChild(ok); helpEl.appendChild(card); wrap.appendChild(helpEl); };
    const tabs = mk('div', 'display:flex;gap:6px;margin:0 0 4px'); ['How to play', 'Log Jam', 'Sprint', 'Medals'].forEach((n, i) => { const t = mk('button', 'flex:1;border:'+(helpPage == i ? '3px' : '1.5px')+' solid '+INK+';border-radius:999px;background:'+(helpPage == i ? '#F6E3A1' : '#EDE9D8')+';padding:2px 2px;font-family:'+A.font+';font-weight:700;font-size:12.5px;color:#015640;cursor:pointer', n); t.dataset.tab = i; t.dataset.on = helpPage == i ? '1' : '0'; liv(t, 't' + i); t.onclick = () => reopen(i); tabs.appendChild(t); }); card.appendChild(tabs);
    if (helpPage == 3) {   // 46d: the Medals page
      line('Medals.', 'Each of the three games has a bronze, a silver and a gold medal. They are worked out from your records on this device, so your old bests count. Medals pay no points and no tickets.');
      MD.forEach(e => { const m = medalOf(e), v = rn(e.rec), rw = mk('div', 'display:flex;align-items:center;gap:6px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:3px 8px;margin:5px 0'); rw.dataset.md = e.k; rw.dataset.m = m;
        const lf = mk('div', 'flex:1;min-width:0'); lf.append(mk('div', 'font-size:13.5px;font-weight:700', e.n), mk('div', 'font-size:11.5px;font-weight:600', (e.lo ? 'Best time: ' : 'Best score: ') + (v ? (e.lo ? fmtT(v) : A.fmt(v)) : 'none yet')), mk('div', 'font-size:11.5px;font-weight:600', m ? 'You hold the ' + MN[m].toLowerCase() + ' medal.' : 'No medal yet.')); rw.appendChild(lf);
        e.lim.forEach((L, i) => { const d = mk('div', 'width:76px;text-align:center;opacity:' + (m > i ? 1 : .42)); d.append(pic(34, 46, q => medalAt(q, 17, 31, 12, i + 1)), mk('div', 'font-size:10px;font-weight:700;line-height:1.1', e.lo ? fmtT(L) + ' or less' : fmtN(L) + ' points')); rw.appendChild(d); }); card.appendChild(rw); });
      const pts = mPts(), ir = SK.find(q => q.m == 3), iOpen = has(ir), on = skNow() == 'iron', bx = mk('div', 'display:flex;align-items:center;gap:9px;margin:6px 0 0');
      const ib = mk('button', 'border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#EDE9D8')+';padding:4px 6px;font-family:'+A.font+';font-weight:700;font-size:10.5px;color:#015640;cursor:'+(iOpen ? 'pointer' : 'default')+';opacity:'+(iOpen ? 1 : .55)); ib.dataset.sk = 'iron'; ib.dataset.open = iOpen ? '1' : '0';
      ib.append(pic(60, 31, q => { mini(q, 'T', 2, 2, 14, 'iron'); cellAt(q, 44, 16, 'L', 'iron', 14/22); }), mk('div', '', iOpen ? ir.n : NEED_M + ' medal points')); if (iOpen) { liv(ib, 'kiron'); ib.onclick = () => { REC.sk = 'iron'; skin = 'iron'; saveRec(); reopen(3); }; }
      const it = mk('div', 'flex:1;font-size:12.5px;line-height:1.25'); it.dataset.gp = 'ts-mpts'; it.append(mk('b', '', 'Medal points: ' + pts + ' of 9. '), document.createTextNode('Bronze is 1, silver 2, gold 3. ' + NEED_M + ' points earn the Ironwood timber for all three games' + (iOpen ? (on ? '. It is on.' : '. Press it to put it on.') : '.') + ' The other kinds of timber are on the How to play page.'));
      bx.append(ib, it); card.appendChild(bx);
      okBtn(); return; }
    if (helpPage == 1) {   // 42p: the Log Jam page
      card.appendChild(pic(160, 58, q => { q.scale(.64, .64); q.fillStyle = INK; rr(q, 1, 1, 248, 90, 9); q.fill(); q.fillStyle = '#243F49'; rr(q, 4, 4, 242, 84, 6.5); q.fill(); const s = 16, x0 = 45, G = [3, 7, 1];
        G.forEach((gp, r) => { for (let x = 0; x < 10; x++) if (x != gp) cellAt(q, x0 + x*s, 38 + r*s, 'G', 'pine', s/22); });
        q.strokeStyle = '#BFE3EA'; q.lineWidth = 1.6; q.setLineDash([3, 3]); rr(q, x0 + 3*s + 2, 40, s - 4, s - 4, 2); q.stroke(); q.setLineDash([]); for (let r = 0; r < 2; r++) cellAt(q, x0 + 3*s, 4 + r*s, 'I', skNow(), s/22); }, 'display:block;margin:0 auto 5px'));
      line('Log Jam.', 'Six rows of logs are jammed at the bottom of the board. Every row has one gap.');
      line('Clear it.', 'Fill the gap and the row floats away. You win when no jammed log is left, and lose when the timber reaches the top.');
      line('Time.', 'A stopwatch runs, and the gold mark on the bar is your best time, running. The timber always falls at one speed.');
      line('Just for the record.', 'Log Jam pays no points and no tickets. It has no saws, no ember blocks and no questions, and it is never saved. Hold works. A pause hides the board.');
      head('Your Log Jam records on this device');
      const gj = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); gj.dataset.gp = 'ts-jrec';
      [['Best time', rn('jb') ? fmtT(rn('jb')) : 'none yet', 'jb'], ['Jams cleared', String(A.fmt(rn('jg'))), 'jg'], ['Rounds', String(A.fmt(rn('jt'))), 'jt']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', v), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.jrec = k; gj.appendChild(d); }); card.appendChild(gj);
      line('', 'Clear ' + SK.find(q => q.m).need + ' jams to earn the Driftwood timber for both games.');  card.lastChild.style.marginTop = '5px';
      { const pe = SK.find(q => q.m == 4), pOpen = has(pe), on = skNow() == 'paint', bx = mk('div', 'display:flex;align-items:center;gap:8px;margin:4px 0 0;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:3px 7px'); bx.dataset.gp = 'ts-deep'; bx.dataset.open = dOpen() ? '1' : '0';
        const pb = mk('button', 'border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#FBF7EE')+';padding:3px 5px;font-family:'+A.font+';font-weight:700;font-size:10px;color:#015640;white-space:nowrap;cursor:'+(pOpen ? 'pointer' : 'default')+';opacity:'+(pOpen ? 1 : .55)); pb.dataset.sk = 'paint'; pb.dataset.open = pOpen ? '1' : '0';
        pb.append(pic(60, 31, q => { mini(q, 'T', 2, 2, 14, 'paint'); cellAt(q, 44, 16, 'W', 'pine', 14/22); }), mk('div', '', pOpen ? pe.n : pe.need + ' Deep Jams')); if (pOpen) { liv(pb, 'kpaint'); pb.onclick = () => { REC.sk = 'paint'; skin = 'paint'; saveRec(); reopen(1); }; }
        const tx = mk('div', 'flex:1;font-size:11.5px;line-height:1.2'); tx.append(mk('b', '', 'Deep Jam. '), document.createTextNode('Eight rows of sunken logs, two gaps in each. ' + (dOpen() ? 'Pick it on the Log Jam screen' + (TOUCH ? '' : ' (or press J)') + '. Best time: ' + (rn('db') ? fmtT(rn('db')) : 'none yet') + ', cleared: ' + A.fmt(rn('dg')) + '.' : 'Opens after ' + NEED_D + ' cleared jams. You have ' + rn('jg') + '.') + ' ' + pe.need + ' cleared Deep Jams earn the Painted timber. In a pause, Give up' + (TOUCH ? '' : ' (G)') + ' ends a round; it is not counted.')); bx.append(pb, tx); card.appendChild(bx); }
      if (!jOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;margin:6px 0 0;padding:5px 8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px', 'Opens after ' + NEED_J + ' games of Timber Stack. You have played ' + rn('g') + '.'); d.dataset.gp = 'ts-jlock'; card.appendChild(d); }
      else if (waiting() || pausedF) { const d = mk('div', 'font-size:12.5px;font-weight:700;margin:6px 0 0', 'Finish or leave the game you are in first.'); d.dataset.gp = 'ts-jbusy'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:7px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640', mode == 'j' ? 'Back to Timber Stack' : 'Play Log Jam'); go.dataset.gp = 'ts-jgo'; liv(go, 'go'); go.onclick = () => { const m = mode == 'j' ? 'c' : 'j'; closeHelp(); swap(m); }; card.appendChild(go); }
      okBtn(); return; }
    if (helpPage == 2) {   // 44l: the Sawmill Sprint page
      card.appendChild(pic(160, 58, q => { q.scale(.64, .64); q.fillStyle = INK; rr(q, 1, 1, 248, 90, 9); q.fill(); q.fillStyle = '#352A26'; rr(q, 4, 4, 242, 84, 6.5); q.fill(); const s = 16, x0 = 14, sk = skNow();
        ['JJJ.LLOOSS', 'JTTTLZZOOS', 'IIII.TZZ.L'].forEach((row, r) => row.split('').forEach((k, x) => { if (k != '.') cellAt(q, x0 + x*s, 38 + r*s, k, sk, s/22); })); mini(q, 'I', x0 + 3*s, 6, s, sk);
        const cx = 208, cy = 50; q.lineJoin = 'round'; q.strokeStyle = INK; q.lineWidth = 2.6; q.fillStyle = '#9A6A3A'; rr(q, cx - 5, cy - 33, 10, 9, 2); q.fill(); q.stroke(); q.fillStyle = '#F6E3A1'; q.beginPath(); q.arc(cx, cy, 25, 0, 7); q.fill(); q.stroke(); q.fillStyle = '#FBF7EE'; q.beginPath(); q.arc(cx, cy, 19, 0, 7); q.fill(); q.lineWidth = 1.6; q.stroke();
        q.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i*Math.PI/6; q.beginPath(); q.arc(cx + Math.cos(a)*15, cy + Math.sin(a)*15, i % 3 ? .9 : 1.6, 0, 7); q.fill(); } q.lineWidth = 2.6; q.lineCap = 'round'; q.strokeStyle = '#C9584A'; q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx + 9, cy - 10); q.stroke(); q.fillStyle = INK; q.beginPath(); q.arc(cx, cy, 2.4, 0, 7); q.fill(); }, 'display:block;margin:0 auto 5px'));
      line('Sawmill Sprint.', 'The board starts empty. Clear ' + SN + ' lines as fast as you can.');
      line('Time.', 'A stopwatch runs while you play, and your best time is kept. The gold mark on the bar is your best time, running. The timber always falls at the same speed, so ' + (TOUCH ? 'the Drop button' : 'dropping with Space') + ' is what makes you fast.');
      line('Just for the record.', 'A sprint pays no points and no tickets. It has no saws, no ember blocks and no questions, and it is never saved. Hold works. A pause hides the board.');
      head('Your sprint records on this device');
      const gs = mk('div', 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px;text-align:center'); gs.dataset.gp = 'ts-srec';
      [['Best time', rn('sb') ? fmtT(rn('sb')) : 'none yet', 'sb'], ['Sprints finished', String(A.fmt(rn('sg'))), 'sg'], ['Rounds', String(A.fmt(rn('sr'))), 'sr']].forEach(([n, v, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', v), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.srec = k; gs.appendChild(d); }); card.appendChild(gs);
      line('', 'Finish ' + SK.find(q => q.m == 2).need + ' sprints to earn the Cedar timber for all three games.');  card.lastChild.style.marginTop = '5px';
      { const pe = SK.find(q => q.m == 5), pOpen = has(pe), on = skNow() == 'carve', bx = mk('div', 'display:flex;align-items:center;gap:8px;margin:4px 0 0;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:10px;padding:3px 7px'); bx.dataset.gp = 'ts-haul'; bx.dataset.open = lOpen() ? '1' : '0';   // 50q
        const pb = mk('button', 'border:'+(on ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(on ? '#F6E3A1' : '#FBF7EE')+';padding:3px 5px;font-family:'+A.font+';font-weight:700;font-size:10px;color:#015640;white-space:nowrap;cursor:'+(pOpen ? 'pointer' : 'default')+';opacity:'+(pOpen ? 1 : .55)); pb.dataset.sk = 'carve'; pb.dataset.open = pOpen ? '1' : '0';
        pb.append(pic(60, 31, q => { mini(q, 'T', 2, 2, 14, 'carve'); cellAt(q, 44, 16, 'L', 'carve', 14/22); }), mk('div', '', pOpen ? pe.n : pe.need + ' Long Hauls')); if (pOpen) { liv(pb, 'kcarve'); pb.onclick = () => { REC.sk = 'carve'; skin = 'carve'; saveRec(); reopen(2); }; }
        const tx = mk('div', 'flex:1;font-size:11.5px;line-height:1.2'); tx.append(mk('b', '', 'Long Haul. '), document.createTextNode('A sprint of ' + LN + ' lines, with its own best time and no medal. ' + (lOpen() ? 'Pick it on the Sprint screen' + (TOUCH ? '' : ' (or press L)') + '. Best time: ' + (rn('hb') ? fmtT(rn('hb')) : 'none yet') + ', finished: ' + A.fmt(rn('hg')) + '.' : 'Opens after ' + NEED_L + ' finished sprints. You have ' + rn('sg') + '.') + ' ' + pe.need + ' finished Long Hauls earn the Carved timber.')); bx.append(pb, tx); card.appendChild(bx); }
      if (!sOpen()) { const d = mk('div', 'font-size:12.5px;font-weight:700;margin:6px 0 0;padding:5px 8px;background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px', 'Opens after ' + NEED_S + ' games of Timber Stack. You have played ' + rn('g') + '.'); d.dataset.gp = 'ts-slock'; card.appendChild(d); }
      else if (waiting() || pausedF) { const d = mk('div', 'font-size:12.5px;font-weight:700;margin:6px 0 0', 'Finish or leave the game you are in first.'); d.dataset.gp = 'ts-sbusy'; card.appendChild(d); }
      else { const go = mk('button', 'display:block;margin:7px auto 0;border:2.5px solid '+INK+';border-radius:999px;padding:5px 22px;font-family:'+A.font+';font-weight:700;font-size:14px;cursor:pointer;background:#F6E3A1;color:#015640', mode == 's' ? 'Back to Timber Stack' : 'Play a sprint'); go.dataset.gp = 'ts-sgo'; liv(go, 'go'); go.onclick = () => { const m = mode == 's' ? 'c' : 's'; closeHelp(); swap(m); }; card.appendChild(go); }
      okBtn(); return; }
    line('Stack.', TOUCH ? 'Swipe left or right to move the falling timber, tap the board or swipe up to turn it, swipe down to lower it. The Drop button drops it. The dashed outline shows where it lands.' : 'The arrow keys or A / D move the falling timber, Up or W turns it (Z turns it back), Down or S lowers it, Space drops it. The dashed outline shows where it lands.');
    line('Lines.', 'A row with no gaps is cleared: 100 for one, 300 for two, 500 for three, four at once 800, times the level.');
    line('Levels.', 'Every 10 lines: faster, and one more saw. A new sky at levels 3, 5 and 7.');
    line('Saw.', (TOUCH ? 'The Saw button' : 'X') + ' cuts off the bottom row for 50 times the level.', pic(18, 18, q => sawAt(q, 9, 9, 8, 0), ic));
    line('Hold.', (TOUCH ? 'The Hold button' : 'C or Shift') + ' puts the piece aside and brings back the one put there before. Once for every piece.');
    line('Pause.', (TOUCH ? 'The round button pauses.' : 'Enter or the round button.') + ' Leaving the window pauses too.', pic(18, 18, q => pauseAt(q, 9, 9, 7.5), ic));
    line('Ember.', 'From level 2 an ember block falls now and then. It burns itself and every block touching it, corners too: 15 times the level each.', pic(18, 18, q => cellAt(q, 0, 0, 'B', 'pine', 18/22), ic));
    head('Your records on this device');
    const grid2 = mk('div', 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center'); grid2.dataset.gp = 'ts-rec';
    [['Best score', 'bs'], ['Most lines in a game', 'bl'], ['Top level', 'lv'], ['Lines cleared', 'ln'], ['Four at once', 'f4'], ['Blocks burned', 'em'], ['Saws used', 'sw'], ['Games', 'g']].forEach(([n, k]) => { const d = mk('div', 'background:#EDE9D8;border:1.5px solid '+INK+';border-radius:8px;padding:2px 1px'); d.append(mk('div', 'font-size:14px;font-weight:700;line-height:1.15', String(A.fmt(rn(k)))), mk('div', 'font-size:9.5px;font-weight:600', n)); d.firstChild.dataset.rec = k; grid2.appendChild(d); });
    card.appendChild(grid2);
    head('Timber (clear more lines in one game to earn more)');
    const row = mk('div', 'display:grid;grid-template-columns:repeat(6,1fr);gap:3px'); const now = skNow();
    SK.filter(e => e.m != 3 && e.m != 4 && e.m != 5).forEach(e => { const open = has(e), bt = mk('button', 'border:'+(now == e.k ? '3px' : '1.5px')+' solid '+INK+';border-radius:10px;background:'+(now == e.k ? '#F6E3A1' : '#EDE9D8')+';padding:4px 1px;white-space:nowrap;overflow:hidden;font-family:'+A.font+';font-weight:700;font-size:10px;color:#015640;cursor:'+(open ? 'pointer' : 'default')+';opacity:'+(open ? 1 : .55)); bt.dataset.sk = e.k; bt.dataset.open = open ? '1' : '0';
      bt.append(pic(60, 31, q => { mini(q, 'T', 2, 2, 14, e.k); cellAt(q, 44, 16, 'L', e.k, 14/22); }), mk('div', '', open ? e.n : e.need + (e.m == 2 ? ' sprints' : e.m ? ' jams' : ' lines'))); if (open) { liv(bt, 'k' + e.k); bt.onclick = () => { REC.sk = e.k; skin = e.k; saveRec(); reopen(0); }; } row.appendChild(bt); });
    card.appendChild(row);
    okBtn(); };
  // while the card is open it takes Escape / Enter / Space first (so Escape leaves the card before it leaves the game) and no key reaches the game under it
  const helpKey = e => { if (!helpOpen) return;
    if (e.key == 'Tab') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); const live = helpEl ? [...helpEl.querySelectorAll('[data-live]')] : []; if (!live.length) return; let i = live.indexOf(document.activeElement); const was = kbFoc; kbFoc = true; i = i < 0 || !was ? (e.shiftKey ? live.length - 1 : 0) : (i + (e.shiftKey ? live.length - 1 : 1)) % live.length; if (document.activeElement == live[i]) live[i].blur(); live[i].focus(); return; }   // 44l
    if (e.key == 'h' || e.key == 'H') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); return; }
    if (e.key != 'Escape' && e.target && e.target.dataset && (e.target.dataset.tab != null || e.target.dataset.gp == 'ts-jgo' || e.target.dataset.gp == 'ts-sgo' || (kbFoc && e.target.dataset.live && (e.key == 'Enter' || e.key == ' '))) && helpEl && helpEl.contains(e.target)) { e.stopPropagation(); return; }   /* 42p: Enter or Space on a tab or a button of the card presses it */ if (e.key == 'Escape' || e.key == 'Enter' || e.key == ' ') { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); closeHelp(); } else if (/^(Arrow\w+|[adwszxcADWSZXC]|Shift)$/.test(e.key)) { e.stopPropagation(); e.stopImmediatePropagation(); } };
  window.addEventListener('keydown', helpKey, true);

  reset();
  // ---- save & resume. 40e: the falling piece, the hold lock and the second chances are in the save now; a save that cannot be read is refused and handed back untouched ----
  { const R = api.resume; if (R && typeof R == 'object') { try { const G = R.grid; if (!Array.isArray(G) || G.length != CH || G.some(r => !Array.isArray(r) || r.length != CW || r.some(v => v && !(typeof v == 'string' && COL[v])))) throw new Error('bad grid');
      const num = (v, lo) => { const n = Math.floor(Number(v)); if (!(n === n) || n < lo || n > 1e15) throw new Error('bad number'); return n; };
      const sc = num(R.score, 0), ln = num(R.lines, 0), lv = num(R.level, 1), sw = num(R.saws, 0);
      grid = G.map(r => r.map(v => v || 0)); score = sc; lines = ln; level = lv; saws = sw; hold = SH[R.hold] ? R.hold : null; const nx = Array.isArray(R.next) ? R.next.filter(k => SH[k]) : []; if (nx.length) next = nx.slice();
      if (R.ch != null) chances = Math.max(0, Math.min(99, R.ch | 0)); rf = Math.max(0, R.rf | 0); re = Math.max(0, R.re | 0); rs = Math.max(0, R.rs | 0);
      const P = R.cur; let put = false;
      if (P && SH[P.k] && Array.isArray(P.m) && P.m.length >= 1 && P.m.length <= 4 && P.m.every(r => Array.isArray(r) && r.length == P.m[0].length && r.length >= 1 && r.length <= 4) && P.m.reduce((a, r) => a + r.filter(v => v).length, 0) == SH[P.k].reduce((a, r) => a + r.filter(v => v).length, 0)) { const m = P.m.map(r => r.map(v => v ? 1 : 0)), x = P.x | 0, y = P.y | 0; if (y >= -2 && fits(m, x, y)) { while (next.length < 3) next.push(draw7()); cur = {k:P.k, m, x, y}; lockT = 0; dropT = 0; canHold = R.can !== 0; put = true; } }
      if (!put) spawnP();
      api.score(score); resumed = true; } catch(e) { console.error('[save] stack resume failed', e); badSave = R; reset(); } } }
  const begin = () => { if (overT > 0 || helpOpen || quizzing) return; rep = null; sureT = 0; if (pausedF) { pausedF = false; st = 'play'; readyT = .6; return; }   /* 42p: going on from a pause, with a short READY */ if (st == 'dead') reset(); if (mode == 'c') badSave = null; st = 'play'; };
  // keys: a held key moves and lowers, but it is one turn, one drop, one hold, one saw, and it never starts a game. Keys do nothing while a question is up.
  const offK = A.keys(e=>{ if (helpOpen || quizzing) return; const k = e.key.length==1 ? e.key.toLowerCase() : e.key;
    if (st!='play') { if ((k==' ' || k=='Enter') && !e.repeat) begin(); else if (k == 'h' && !e.repeat && overT <= 0) openHelp(); else if (k == 'g' && !e.repeat) giveUp(); else if (k == 'j' && !e.repeat && dOpen()) pickDeep(!deep); else if (k == 'l' && !e.repeat && lOpen()) pickLong(!haul); return; }
    if (k == 'Enter') { if (!e.repeat) pause(); return; }   // 42p
    // 44l: move and lower repeat by the game's own clock (0.17 s, then every 0.045 s), not by the keyboard's
    const hk = (f) => { if (!e.repeat) { f(); rep = {k, f, t:DAS}; } };
    if (k=='ArrowLeft' || k=='a') hk(() => move(-1)); else if (k=='ArrowRight' || k=='d') hk(() => move(1)); else if (k=='ArrowDown' || k=='s') hk(soft); else if (e.repeat) return;
    else if (k=='ArrowUp' || k=='w') turn(1); else if (k=='z') turn(-1); else if (k==' ') hard(); else if (k=='c' || k=='Shift') doHold(); else if (k=='x') saw(); });
  // pointer: a click or tap starts or opens the card; during play a finger tap on the board turns the piece (swipes come from the arcade)
  const onKU = e => { const k = e.key && e.key.length==1 ? e.key.toLowerCase() : e.key; if (rep && rep.k == k) rep = null; }; window.addEventListener('keyup', onKU);
  const pt = e => { const r = c.getBoundingClientRect(); return {x:(e.clientX - r.left)*w/r.width, y:(e.clientY - r.top)*h/r.height}; };
  const onDown = e => { pressing = true; try { onDown0(e); } finally { pressing = false; } };
  const onDown0 = e => { if (helpOpen || quizzing) return; const q = pt(e); if (st != 'play') { pd = null; if (gbOn() && inB(q, GB)) { giveUp(); return; } if (dpOn() && inB(q, DP)) { if (overT <= 0) pickDeep(false); return; } if (dpOn() && inB(q, DQ)) { if (overT <= 0) pickDeep(true); return; } if (lpOn() && inB(q, DP)) { if (overT <= 0) pickLong(false); return; } if (lpOn() && inB(q, DQ)) { if (overT <= 0) pickLong(true); return; } if (mlB && inB(q, mlB)) { if (overT <= 0) openHelp(hOn() ? 2 : mode == 'j' && deep ? 1 : 3); return; } const hx = hb(); if (q.x >= hx.x && q.x <= hx.x + hx.w && q.y >= hx.y && q.y <= hx.y + hx.h) { if (overT <= 0) openHelp(); return; } if (showMB() && q.x >= MB.x && q.x <= MB.x + MB.w && q.y >= MB.y && q.y <= MB.y + MB.h) { if (overT <= 0) mbPress(); return; } if (showMB() && q.x >= SB.x && q.x <= SB.x + SB.w && q.y >= SB.y && q.y <= SB.y + SB.h) { if (overT <= 0) sbPress(); return; } begin(); return; }
    if (Math.hypot(q.x - PB.x, q.y - PB.y) <= PB.r + 9) { pause(); return; }   // 42p: the round pause button
    pd = {x:e.clientX, y:e.clientY, id:e.pointerId, tp:e.pointerType}; };
  const onUp = e => { if (!pd || pd.id != e.pointerId) return; const d = Math.max(Math.abs(e.clientX - pd.x), Math.abs(e.clientY - pd.y)), tp = pd.tp; pd = null; if (st == 'play' && !quizzing && !helpOpen && tp == 'touch' && d < 14 && pt(e).x < BX + CW*S + 12) turn(1); };
  c.addEventListener('pointerdown', onDown); c.addEventListener('pointerup', onUp);
  const offL = A.loop(dt=>{ if (st=='play' && !quizzing) { if (readyT > 0) readyT -= dt; else { if (mode != 'c') jT += dt; if (rep && !dbgRep) { rep.t -= dt; let n = 0; while (rep && rep.t <= 0 && n++ < 4) { rep.f(); if (rep) rep.t += ARR; } } tick(dt); } } else rep = null; fx(dt); draw(); });
  // 42p: a Log Jam round is never the saved game (a save that could not be read is still handed back untouched)
  const snapFn = () => mode != 'c' ? (badSave || null) : st=='play' || (st=='ready' && resumed) ? {grid,score,lines,level,saws,hold,next,cur:cur ? {k:cur.k, m:cur.m, x:cur.x, y:cur.y} : null,can:canHold ? 1 : 0,ch:chances + (quizDie ? 1 : 0),rf,re,rs} : (st=='ready' && badSave) ? badSave : null;
  api.snap && api.snap(snapFn);
  A._dbg = A._dbg || {}; A._dbg.stack = { gp:() => ({st, score, lines, level, saws, hold, canHold, next:next.slice(), cur:cur && {k:cur.k, x:cur.x, y:cur.y, m:cur.m.map(r => r.slice())}, grid:grid.map(r => r.join('').replace(/0/g, '.')), skin, newSk, newMd, medals:MD.map(medalOf), mpts:mPts(), tier:tierOf(), fall:fallFx ? {sh:fallFx.sh.slice(), t:fallFx.t} : null, mline:medalLine(MD[mode == 'j' ? 1 : mode == 's' ? 2 : 0], medalOf(MD[mode == 'j' ? 1 : mode == 's' ? 2 : 0])), rec:REC, recBad, HB:hb(), MB, PB, mode, pausedF, readyT, jT, jEnd, jWon, jNew, jLeft:jLeft(), helpPage, deep, gaveUp:left, sureT, dOpen:dOpen(), DP, DQ, GB, DN, NEED_D, gbOn:gbOn(), dpOn:dpOn(), haul, hOn:hOn(), lOpen:lOpen(), lpOn:lpOn(), LN, NEED_L, sn:sn(), ghost:ghost(), ML:mlB, bestK:bestK(), pace:mode == 'c' ? 0 : pace(), jr:jr(), jOpen:jOpen(), showMB:showMB(), NEED_J, JR, SB, NEED_S, SN, sOpen:sOpen(), left:leftN(), kbFoc, foc:focId, rep:rep ? rep.k : '', DAS, ARR, touch:TOUCH, helpOpen, overT, resumed, quizzing, chances, bad:!!badSave, pops:pops.map(q => q.txt), ban:ban ? ban.txt : '', banSub:ban ? ban.sub : '', banQ:banQ.map(q => q.txt), said:saidLog.slice(), parts:parts.length, shT, flashes:flashes.length, trail:!!trail, sawFx, run:[rf, re, rs]}),
    help:pg => openHelp(pg), pause:() => pause(), blur:() => onBlur(), swap:m => swap(m), giveUp:() => giveUp(), pickDeep:v => pickDeep(v), pickLong:v => pickLong(v), say:(a, b) => say(a, b), mb:() => mbPress(), sb:() => sbPress(), snapNow:() => snapFn(), art:{cellAt, paint}, jam:gaps => { if (mode == 'j') { grid = [...Array(CH)].map(()=>Array(CW).fill(0)); jamFill(gaps); } }, hold:v => { dbgHold = !!v; }, snap:() => JSON.parse(JSON.stringify({grid,score,lines,level,saws,hold,next,cur:{k:cur.k, m:cur.m, x:cur.x, y:cur.y},can:canHold ? 1 : 0,ch:chances,rf,re,rs})),
    set:o => { if (o.grid) grid = o.grid; if (o.rows) { grid = [...Array(CH)].map(()=>Array(CW).fill(0)); flashes = []; fallFx = null; } if (o.rows) o.rows.forEach((s, i) => { grid[CH - o.rows.length + i] = s.split('').map(ch => ch == '.' ? 0 : ch); }); if (o.piece) { cur = {k:o.piece, m:SH[o.piece].map(r => r.slice()), x:o.x != null ? o.x : 3, y:o.y || 0}; lockT = 0; dropT = 0; } if (o.score != null) { score = o.score; api.score(score); } if (o.lines != null) lines = o.lines; if (o.level != null) level = o.level; if (o.saws != null) saws = o.saws; if (o.overT != null) overT = o.overT; if (o.next) next = o.next.slice(); if (o.jT != null) jT = o.jT; if (o.readyT != null) readyT = o.readyT; if (o.rec) { Object.assign(REC, o.rec); saveRec(); skin = skNow(); } } };
  return ()=>{ offK(); offL(); c.removeEventListener('pointerdown', onDown); c.removeEventListener('pointerup', onUp); window.removeEventListener('keydown', helpKey, true); window.removeEventListener('keyup', onKU); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis); closeHelp(); saveRec(); try { delete A._dbg.stack; } catch(e) {} };
}});
})();
